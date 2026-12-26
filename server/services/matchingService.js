const pool = require('../config/db');

const STOP_WORDS = new Set([
  'the', 'and', 'with', 'for', 'near', 'lost', 'found', 'item', 'from', 'this', 
  'that', 'has', 'was', 'have', 'are', 'floor', 'block', 'room', 'bench', 'table',
  'desk', 'outside', 'inside', 'black', 'white', 'grey', 'blue', 'brown'
]);

function tokenize(text) {
  if (!text) return new Set();
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !STOP_WORDS.has(w))
  );
}

function calculateJaccard(tokensA, tokensB) {
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  let intersectionCount = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) {
      intersectionCount++;
    }
  }
  const unionCount = tokensA.size + tokensB.size - intersectionCount;
  return unionCount === 0 ? 0 : intersectionCount / unionCount;
}

/**
 * Find potential matches for an item
 * @param {Object} targetItem
 * @returns {Promise<Array>}
 */
async function findPotentialMatches(targetItem) {
  const oppositeType = targetItem.item_type === 'LOST' ? 'FOUND' : 'LOST';

  // Fetch candidate active opposite items
  const [candidates] = await pool.query(
    `SELECT i.id, i.title, i.item_type, i.category_id, i.location_id, 
            i.specific_location, i.description, i.event_date, i.status,
            c.name AS category_name, l.name AS location_name, l.campus_zone,
            img.image_url
     FROM items i
     JOIN categories c ON i.category_id = c.id
     JOIN locations l ON i.location_id = l.id
     LEFT JOIN item_images img ON i.id = img.item_id AND img.is_primary = 1
     WHERE i.item_type = ? 
       AND i.id != ? 
       AND i.status IN ('ACTIVE', 'CLAIM_REQUESTED')
     ORDER BY i.created_at DESC LIMIT 50`,
    [oppositeType, targetItem.id]
  );

  const targetTokens = tokenize(`${targetItem.title} ${targetItem.description}`);
  const targetDate = new Date(targetItem.event_date).getTime();

  const scoredMatches = candidates.map(candidate => {
    let score = 0;
    const reasons = [];

    // 1. Category match (35 points)
    if (candidate.category_id === targetItem.category_id) {
      score += 35;
      reasons.push('Same Category');
    }

    // 2. Keyword & text similarity (30 points)
    const candidateTokens = tokenize(`${candidate.title} ${candidate.description}`);
    const jaccard = calculateJaccard(targetTokens, candidateTokens);
    const keywordPoints = Math.round(jaccard * 30);
    score += keywordPoints;
    if (keywordPoints > 8) {
      reasons.push('Matching keywords/title');
    }

    // 3. Location proximity (20 points)
    if (candidate.location_id === targetItem.location_id) {
      score += 20;
      reasons.push('Same Campus Location');
    } else if (candidate.campus_zone && targetItem.campus_zone && candidate.campus_zone === targetItem.campus_zone) {
      score += 10;
      reasons.push('Same Campus Zone');
    }

    // 4. Date proximity (15 points)
    const candDate = new Date(candidate.event_date).getTime();
    const diffDays = Math.abs(targetDate - candDate) / (1000 * 60 * 60 * 24);
    if (diffDays <= 14) {
      const datePoints = Math.round(15 * Math.max(0, 1 - (diffDays / 14)));
      score += datePoints;
      if (datePoints >= 10) {
        reasons.push('Occurred within few days');
      }
    }

    return {
      ...candidate,
      matchScore: Math.min(100, score),
      matchReasons: reasons
    };
  });

  // Filter items with at least 45% confidence and sort highest score first
  return scoredMatches
    .filter(m => m.matchScore >= 45)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 6);
}

module.exports = { findPotentialMatches };
