import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../services/auth_service.dart';
import '../services/database_service.dart';

class TaskScreen extends StatefulWidget {
  const TaskScreen({super.key});

  @override
  State<TaskScreen> createState() => _TaskScreenState();
}

class _TaskScreenState extends State<TaskScreen> {
  final _authService = AuthService();
  final _db          = DatabaseService.instance;

  @override
  Widget build(BuildContext context) {
    final uid = FirebaseAuth.instance.currentUser?.uid ?? '';

    return Scaffold(
      backgroundColor: Colors.black,
      body: Stack(
        children: [
          _buildBackground(),
          SafeArea(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _buildHeader(uid),
                Expanded(child: _buildBody(uid)),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ── Background glow orbs ─────────────────────────────────────────────────

  Widget _buildBackground() {
    return Stack(
      children: [
        Positioned(top: -80, right: -60, child: _glowOrb(size: 280, opacity: 0.10)),
        Positioned(bottom: -60, left: -40, child: _glowOrb(size: 240, opacity: 0.07)),
      ],
    );
  }

  Widget _glowOrb({required double size, required double opacity}) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        gradient: RadialGradient(
          colors: [Colors.white.withOpacity(opacity), Colors.transparent],
        ),
      ),
    );
  }

  // ── Header ───────────────────────────────────────────────────────────────

  Widget _buildHeader(String uid) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(24, 24, 16, 0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Rewards & Tasks',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 26,
                    fontWeight: FontWeight.bold,
                    letterSpacing: -0.5,
                  ),
                ),
                const SizedBox(height: 6),
                _buildPointsBadge(uid),
              ],
            ),
          ),
          _buildFlaggedBadge(uid),
          _buildSignOutButton(),
        ],
      ),
    );
  }

  /// Live points counter from the user's Firestore document.
  Widget _buildPointsBadge(String uid) {
    return StreamBuilder<UserModel?>(
      stream: _db.streamUserDocument(uid),
      builder: (context, snapshot) {
        final points    = snapshot.data?.points ?? 0;
        final isFlagged = snapshot.data?.isFlagged ?? false;

        return ClipRRect(
          borderRadius: BorderRadius.circular(10),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 8, sigmaY: 8),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: (isFlagged ? Colors.red : Colors.white).withOpacity(0.08),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(
                  color: (isFlagged ? Colors.red : Colors.white).withOpacity(0.15),
                ),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    Icons.stars_rounded,
                    color: isFlagged ? Colors.redAccent : Colors.white70,
                    size: 16,
                  ),
                  const SizedBox(width: 6),
                  Text(
                    '$points pts',
                    style: TextStyle(
                      color: isFlagged ? Colors.redAccent : Colors.white,
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  /// Shows a warning chip when the account has been flagged for review.
  Widget _buildFlaggedBadge(String uid) {
    return StreamBuilder<UserModel?>(
      stream: _db.streamUserDocument(uid),
      builder: (context, snapshot) {
        if (snapshot.data?.isFlagged != true) return const SizedBox.shrink();
        return Padding(
          padding: const EdgeInsets.only(right: 4, top: 2),
          child: Tooltip(
            message: 'Account flagged for review',
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: Colors.red.withOpacity(0.15),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.red.withOpacity(0.3)),
              ),
              child: const Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.flag_rounded, color: Colors.redAccent, size: 14),
                  SizedBox(width: 4),
                  Text(
                    'Flagged',
                    style: TextStyle(
                      color: Colors.redAccent,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildSignOutButton() {
    return IconButton(
      onPressed: () async => _authService.signOut(),
      icon: Icon(Icons.logout_rounded, color: Colors.white.withOpacity(0.5)),
      tooltip: 'Sign Out',
    );
  }

  // ── Body: merge tasks + completed IDs into one widget ────────────────────

  /// Combines two real-time streams:
  ///   1. The list of all active tasks from Firestore.
  ///   2. The set of task IDs already completed by this user.
  ///
  /// This lets each task card know whether it should show as "Claimed" without
  /// any extra round-trips.
  Widget _buildBody(String uid) {
    return StreamBuilder<Set<String>>(
      stream: _db.streamCompletedTaskIds(uid),
      builder: (context, completedSnap) {
        final completedIds = completedSnap.data ?? {};

        return StreamBuilder<List<TaskModel>>(
          stream: _db.streamTasks(),
          builder: (context, taskSnap) {
            if (taskSnap.connectionState == ConnectionState.waiting &&
                completedSnap.connectionState == ConnectionState.waiting) {
              return const Center(
                child: CircularProgressIndicator(color: Colors.white),
              );
            }

            if (taskSnap.hasError) {
              return _buildErrorState();
            }

            final tasks = taskSnap.data ?? [];
            if (tasks.isEmpty) return _buildEmptyState();

            return ListView.builder(
              padding: const EdgeInsets.fromLTRB(16, 24, 16, 32),
              itemCount: tasks.length,
              itemBuilder: (context, i) => _TaskCard(
                task:      tasks[i],
                isClaimed: completedIds.contains(tasks[i].id),
                onClaim:   _onClaimTask,
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(Icons.checklist_rounded, size: 52, color: Colors.white.withOpacity(0.15)),
          const SizedBox(height: 16),
          Text('No tasks available',
              style: TextStyle(color: Colors.white.withOpacity(0.4), fontSize: 16)),
          const SizedBox(height: 6),
          Text('Check back soon.',
              style: TextStyle(color: Colors.white.withOpacity(0.2), fontSize: 13)),
        ],
      ),
    );
  }

  Widget _buildErrorState() {
    return Center(
      child: Text(
        'Failed to load tasks.\nPlease try again.',
        textAlign: TextAlign.center,
        style: TextStyle(color: Colors.white.withOpacity(0.4), fontSize: 15),
      ),
    );
  }

  // ── Claim handler ────────────────────────────────────────────────────────

  /// Calls the Cloud Function via [DatabaseService.claimTask] and shows
  /// appropriate feedback for each result type.
  Future<void> _onClaimTask(TaskModel task) async {
    final result = await _db.claimTask(task.id);

    if (!mounted) return;

    switch (result) {
      case ClaimSuccess(:final pointsEarned):
        _showSnack('+$pointsEarned pts earned!', isError: false);

      case ClaimAlreadyClaimed():
        _showSnack('Already claimed — each task can only be completed once.', isError: true);

      case ClaimFailure(:final message):
        _showSnack(message, isError: true);
    }
  }

  void _showSnack(String message, {required bool isError}) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        content: ClipRRect(
          borderRadius: BorderRadius.circular(12),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 10, sigmaY: 10),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: BoxDecoration(
                color: (isError ? Colors.red : Colors.white).withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: (isError ? Colors.red : Colors.white).withOpacity(0.18),
                ),
              ),
              child: Row(
                children: [
                  Icon(
                    isError ? Icons.error_outline : Icons.check_circle_outline,
                    color: isError ? Colors.redAccent : Colors.white70,
                    size: 18,
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      message,
                      style: TextStyle(
                        color: isError ? Colors.redAccent : Colors.white,
                        fontSize: 14,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

// ─── Task Card ────────────────────────────────────────────────────────────────

class _TaskCard extends StatefulWidget {
  const _TaskCard({
    required this.task,
    required this.isClaimed,
    required this.onClaim,
  });

  final TaskModel task;
  final bool isClaimed;
  final Future<void> Function(TaskModel) onClaim;

  @override
  State<_TaskCard> createState() => _TaskCardState();
}

class _TaskCardState extends State<_TaskCard> {
  bool _isLoading = false;

  Future<void> _handleClaim() async {
    if (_isLoading || widget.isClaimed) return;
    setState(() => _isLoading = true);
    await widget.onClaim(widget.task);
    if (mounted) setState(() => _isLoading = false);
  }

  @override
  Widget build(BuildContext context) {
    final claimed = widget.isClaimed;

    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(20),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 16, sigmaY: 16),
          child: Container(
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(claimed ? 0.03 : 0.05),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: Colors.white.withOpacity(claimed ? 0.06 : 0.10),
              ),
            ),
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // ── Title row ──────────────────────────────────────────────
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        widget.task.title,
                        style: TextStyle(
                          color: Colors.white.withOpacity(claimed ? 0.4 : 1.0),
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                          letterSpacing: -0.2,
                          decoration: claimed ? TextDecoration.lineThrough : null,
                          decorationColor: Colors.white38,
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    claimed
                        ? _ClaimedBadge()
                        : _PointsBadge(points: widget.task.points),
                  ],
                ),

                // ── Description ────────────────────────────────────────────
                if (widget.task.description.isNotEmpty) ...[
                  const SizedBox(height: 8),
                  Text(
                    widget.task.description,
                    style: TextStyle(
                      color: Colors.white.withOpacity(claimed ? 0.25 : 0.45),
                      fontSize: 13.5,
                      height: 1.5,
                    ),
                  ),
                ],

                const SizedBox(height: 16),

                // ── Claim button ────────────────────────────────────────────
                SizedBox(
                  width: double.infinity,
                  height: 42,
                  child: OutlinedButton(
                    onPressed: (claimed || _isLoading) ? null : _handleClaim,
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white,
                      disabledForegroundColor: Colors.white24,
                      side: BorderSide(
                        color: Colors.white.withOpacity(claimed ? 0.08 : 0.25),
                      ),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: _isLoading
                        ? const SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white54,
                            ),
                          )
                        : Text(
                            claimed ? 'Claimed' : 'Claim Reward',
                            style: TextStyle(
                              fontSize: 13.5,
                              fontWeight: FontWeight.w600,
                              color: Colors.white.withOpacity(claimed ? 0.3 : 1.0),
                            ),
                          ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

// ─── Badges ───────────────────────────────────────────────────────────────────

class _PointsBadge extends StatelessWidget {
  const _PointsBadge({required this.points});
  final int points;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.08),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: Colors.white.withOpacity(0.15)),
      ),
      child: Text(
        '+$points pts',
        style: const TextStyle(
          color: Colors.white,
          fontSize: 12,
          fontWeight: FontWeight.w700,
          letterSpacing: 0.3,
        ),
      ),
    );
  }
}

class _ClaimedBadge extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.04),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: Colors.white.withOpacity(0.08)),
      ),
      child: const Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(Icons.check_rounded, color: Colors.white30, size: 13),
          SizedBox(width: 4),
          Text(
            'Done',
            style: TextStyle(
              color: Colors.white30,
              fontSize: 12,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }
}
