// Find members who didn't vote in the polls
// Compares all members against poll voters

const fs = require('fs');

// Normalize phone number for comparison (remove all non-digits except +)
function normalizePhone(phone) {
  if (!phone) return '';
  // Remove spaces, hyphens, parentheses
  return phone.replace(/[\s\-\(\)]/g, '');
}

// Parse member file (Name\nPhone format)
function parseMembers(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const blocks = content.split('\n\n').filter(b => b.trim());

  const members = new Map(); // phone -> {name, phone}

  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(l => l);

    // Find phone number in this block
    let phone = '';
    let name = '';

    for (const line of lines) {
      if (/^\+\d/.test(line)) {
        phone = line;
      } else if (!name && line.length > 0) {
        name = line;
      }
    }

    if (phone) {
      const normalized = normalizePhone(phone);
      members.set(normalized, { name: name || 'Unknown', phone: phone });
    }
  }

  return members;
}

// Parse poll voters file (Name\nPhone\nTimestamp format)
function parsePollVoters(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const blocks = content.split('\n\n').filter(b => b.trim());

  const voters = new Set();

  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(l => l);

    // Find phone number in this block
    for (const line of lines) {
      if (/^\+\d/.test(line)) {
        const normalized = normalizePhone(line);
        voters.add(normalized);
        break;
      }
    }
  }

  return voters;
}

// Main
console.log('🔍 Finding members who did not vote...\n');

// Load all members
const allMembers = parseMembers('/Users/yh/Projects/personal/watsappPoll/whatsapp_members_1763834601922.txt');
console.log(`📊 Total members: ${allMembers.size}`);

// Load poll 1 voters (Dallas active group)
const poll1Voters = parsePollVoters('/Users/yh/Projects/personal/watsappPoll/whatsapp_poll_deduplicated_1763830438295.txt');
console.log(`📊 Poll 1 voters (Dallas active): ${poll1Voters.size}`);

// Load poll 2 voters (India numbers)
const poll2Voters = parsePollVoters('/Users/yh/Projects/personal/watsappPoll/whatsapp_poll_india_numbers_1763830681977.txt');
console.log(`📊 Poll 2 voters (India numbers): ${poll2Voters.size}\n`);

// Combine both polls
const allVoters = new Set([...poll1Voters, ...poll2Voters]);
console.log(`📊 Total unique voters (combined): ${allVoters.size}\n`);

// Find non-voters
const nonVoters = [];
const votedInPoll1 = [];
const votedInPoll2 = [];
const votedInBoth = [];

for (const [normalizedPhone, member] of allMembers.entries()) {
  const inPoll1 = poll1Voters.has(normalizedPhone);
  const inPoll2 = poll2Voters.has(normalizedPhone);

  if (!inPoll1 && !inPoll2) {
    nonVoters.push(member);
  } else if (inPoll1 && inPoll2) {
    votedInBoth.push(member);
  } else if (inPoll1) {
    votedInPoll1.push(member);
  } else if (inPoll2) {
    votedInPoll2.push(member);
  }
}

console.log('📊 Breakdown:');
console.log(`   - Voted in BOTH polls: ${votedInBoth.length}`);
console.log(`   - Voted in Poll 1 only (Dallas active): ${votedInPoll1.length}`);
console.log(`   - Voted in Poll 2 only (India numbers): ${votedInPoll2.length}`);
console.log(`   - Did NOT vote in either poll: ${nonVoters.length}\n`);

// Create CSV output
const csvLines = [
  'Name,Phone,Poll 1 (Dallas active),Poll 2 (India numbers)',
  ...Array.from(allMembers.values()).map(m => {
    const normalized = normalizePhone(m.phone);
    const p1 = poll1Voters.has(normalized) ? 'Yes' : 'No';
    const p2 = poll2Voters.has(normalized) ? 'Yes' : 'No';
    return `"${m.name.replace(/"/g, '""')}","${m.phone}","${p1}","${p2}"`;
  })
];

const csvContent = csvLines.join('\n');

// Create non-voters TXT
const nonVotersTxt = nonVoters
  .map(m => `${m.name}\n${m.phone}`)
  .join('\n\n');

// Write files
fs.writeFileSync('/Users/yh/Projects/personal/watsappPoll/voting_analysis.csv', csvContent);
fs.writeFileSync('/Users/yh/Projects/personal/watsappPoll/non_voters.txt', nonVotersTxt);

console.log('✅ Files created:');
console.log('   - voting_analysis.csv (all members with voting status)');
console.log('   - non_voters.txt (members who did not vote)\n');

console.log(`📄 Sample non-voters (first 10):`);
nonVoters.slice(0, 10).forEach(m => {
  console.log(`   ${m.name} | ${m.phone}`);
});

console.log(`\n✅ Done!`);
