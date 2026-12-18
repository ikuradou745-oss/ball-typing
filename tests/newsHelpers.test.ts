import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NEWS_BODY_MAX,
  NEWS_REACTIONS,
  NEWS_REACTION_META,
  NEWS_SCOPE,
  NEWS_TITLE_MAX,
  aggregateNewsReactionsForPosts,
  formatNewsJstTimestamp,
  isValidNewsReactionType,
  normalizeNewsPostDoc,
  normalizeNewsReactionDoc,
  sanitizeNewsBody,
  sanitizeNewsTitle,
  sortNewsPostsDesc,
} from '../lib/newsHelpers.js';

test('news sanitization, reaction types, and normalization enforce bounds and defaults', () => {
  assert.deepEqual(NEWS_REACTIONS, ['like', 'dislike', 'heart', 'laugh', 'angry']);
  for (const r of NEWS_REACTIONS) {
    assert.ok(NEWS_REACTION_META[r].emoji);
    assert.equal(isValidNewsReactionType(r, false), true);
  }
  assert.equal(isValidNewsReactionType('none', false), false);
  assert.equal(isValidNewsReactionType('none', true), true);
  assert.equal(isValidNewsReactionType('invalid', true), false);

  assert.equal(sanitizeNewsTitle('  アップデート\n告知  ').length <= NEWS_TITLE_MAX, true);
  assert.equal(sanitizeNewsTitle('a'.repeat(NEWS_TITLE_MAX + 20)).length, NEWS_TITLE_MAX);
  assert.equal(sanitizeNewsBody('  本文テスト\r\n2行目  '), '本文テスト\n2行目');
  assert.equal(sanitizeNewsBody('b'.repeat(NEWS_BODY_MAX + 50)).length, NEWS_BODY_MAX);

  const post = normalizeNewsPostDoc('news_1', {
    title: '重要なお知らせ',
    content: 'レイドが開放されました！',
    isAdminVerified: true,
    createdAtMs: 1700000000000,
  });
  assert.equal(post.postId, 'news_1');
  assert.equal(post.authorName, '運営者');
  assert.equal(post.newsScope, NEWS_SCOPE);
  assert.equal(post.deleted, false);
});

test('sortNewsPostsDesc filters deleted posts and orders newest first, and aggregateNewsReactionsForPosts computes counts and myReaction', () => {
  const posts = [
    normalizeNewsPostDoc('p1', { title: 'Old', content: 'old body', createdAtMs: 1000 }),
    normalizeNewsPostDoc('p2', { title: 'New', content: 'new body', createdAtMs: 2000 }),
    normalizeNewsPostDoc('p3', { title: 'Deleted', content: 'del', deleted: true, createdAtMs: 3000 }),
  ];

  const sorted = sortNewsPostsDesc(posts);
  assert.deepEqual(
    sorted.map((p) => p.postId),
    ['p2', 'p1']
  );

  const reactions = [
    normalizeNewsReactionDoc('p2_alice', { reactionType: 'heart' }),
    normalizeNewsReactionDoc('p2_bob', { reactionType: 'like' }),
    normalizeNewsReactionDoc('p2_carol', { reactionType: 'heart' }),
    normalizeNewsReactionDoc('p2_dave', { reactionType: 'none' }),
    normalizeNewsReactionDoc('p1_alice', { reactionType: 'laugh' }),
  ];

  const aliceSummary = aggregateNewsReactionsForPosts(sorted, reactions, 'alice');
  assert.equal(aliceSummary.p2.counts.heart, 2);
  assert.equal(aliceSummary.p2.counts.like, 1);
  assert.equal(aliceSummary.p2.counts.angry, 0);
  assert.equal(aliceSummary.p2.myReaction, 'heart');
  assert.equal(aliceSummary.p1.counts.laugh, 1);
  assert.equal(aliceSummary.p1.myReaction, 'laugh');

  const guestSummary = aggregateNewsReactionsForPosts(sorted, reactions, 'guest_99');
  assert.equal(guestSummary.p2.myReaction, 'none');

  assert.equal(formatNewsJstTimestamp(Date.UTC(2026, 11, 18, 0, 5)), '2026/12/18 09:05 JST');
});
