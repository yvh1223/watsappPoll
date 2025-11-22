// WhatsApp Group Members Extractor - FIXED FINAL
// Only extracts actual group members, not chat history or UI elements

(async () => {
  console.clear();
  console.log("🔄 WhatsApp Member Extractor - Fixed Final\n");

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const phoneRegex = /\+\d{1,3}[\s\-]?\(?\d+\)?[\s\d\-]{7,}/g;

  console.log("🔍 Looking for member list container...\n");

  const allDivs = [...document.querySelectorAll('div')];
  let memberContainer = null;
  let scrollContainer = null;

  // Find the div with "Search members" text
  let maxPhones = 0;
  for (const div of allDivs) {
    const text = div.innerText || div.textContent || '';
    const phoneCount = (text.match(phoneRegex) || []).length;
    const hasSearchMembers = text.includes('Search members');

    if (hasSearchMembers && phoneCount > maxPhones) {
      maxPhones = phoneCount;
      memberContainer = div;
    }
  }

  if (!memberContainer) {
    alert("❌ Could not find member list.\n\nMake sure 'Search members' popup is open!");
    return;
  }

  console.log(`✅ Found member container\n`);

  // Find scrollable container
  const findScrollable = (element, maxDepth = 10) => {
    const children = element.querySelectorAll('div');
    for (const child of children) {
      const style = getComputedStyle(child);
      if (/(auto|scroll)/.test(style.overflowY) && child.scrollHeight > child.clientHeight + 10) {
        return child;
      }
    }

    let current = element;
    for (let i = 0; i < maxDepth; i++) {
      current = current.parentElement;
      if (!current) break;

      const style = getComputedStyle(current);
      if (/(auto|scroll)/.test(style.overflowY) && current.scrollHeight > current.clientHeight + 10) {
        return current;
      }
    }
    return null;
  };

  scrollContainer = findScrollable(memberContainer);

  if (!scrollContainer) {
    console.log("⚠️  No scrollable container found\n");
    scrollContainer = memberContainer;
  } else {
    console.log(`✅ Found scrollable container\n`);
  }

  console.log("🔄 Starting extraction...\n");

  // Go to top
  scrollContainer.scrollTop = 0;
  await sleep(2000);

  const membersByKey = new Map();
  let round = 0;
  let stableCount = 0;
  let lastUniqueCount = 0;
  const MAX_ROUNDS = 10000;
  const STABLE_LIMIT = 100;

  while (round < MAX_ROUNDS && stableCount < STABLE_LIMIT) {
    // Get current text
    const currentText = memberContainer.innerText || memberContainer.textContent || '';
    const lines = currentText.split('\n');

    // CRITICAL: Only parse lines that appear AFTER "Search members" or "Search contacts"
    // and BEFORE any chat-related content
    let inMemberSection = false;
    let foundSearchMembers = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Detect start of member list
      if (line === 'Search members' || line === 'Search contacts') {
        foundSearchMembers = true;
        inMemberSection = true;
        continue;
      }

      // Detect end of member list (chat interface starts)
      if (foundSearchMembers && (
          line.includes('Ask Meta AI') ||
          line === 'All' ||
          line === 'Unread' ||
          line === 'Favorites' ||
          line === 'Message notifications are off' ||
          line === 'Archived' ||
          line.includes('Type a message') ||
          line.includes('Media, links and docs') ||
          line.includes('Starred messages') ||
          line.includes('members') && line.includes('Group') ||
          /^\d{1,2}:\d{2} [AP]M$/.test(line) || // Time stamps like "11:14 AM"
          /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Today|Yesterday)$/.test(line) ||
          line.includes('end-to-end encrypted') ||
          line.includes('Forwarded') ||
          line.includes('http') ||
          line.includes('Reacted')
      )) {
        inMemberSection = false;
        break; // Stop parsing once we hit chat content
      }

      if (!inMemberSection) continue;

      // Skip alphabet headers and UI elements
      if (line.match(/^[~#ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ]$/) ||
          line === 'Group info' ||
          line === '~' ||
          line === '#') {
        continue;
      }

      // Parse phone numbers
      const phonePattern = /^\+\d{1,3}\s?\(?\d+\)?[\s\d\-]{7,}$/;
      if (phonePattern.test(line)) {
        const phone = line;
        let name = '';
        let isAdmin = false;

        // Look back for name
        for (let j = i - 1; j >= Math.max(0, i - 5); j--) {
          const prevLine = lines[j].trim();

          if (!prevLine) continue;

          if (prevLine === 'Group admin') {
            isAdmin = true;
            continue;
          }

          if (prevLine === 'You' ||
              prevLine === '~' ||
              prevLine === '#' ||
              prevLine === 'Search members' ||
              prevLine === 'Search contacts') {
            continue;
          }

          // Skip status messages
          if (/^(Busy|Available|At work|In a meeting|Summer time|Hey there|Change your|I am |I'm |At |You can't|Urgent calls)/i.test(prevLine) ||
              /!\s*$/.test(prevLine) ||
              prevLine.length > 80) {
            continue;
          }

          name = prevLine.replace(/^~\s*/, '').trim();
          break;
        }

        if (!name || name.length < 1) {
          name = 'Unknown';
        }

        const key = `${name}|${phone}`;
        if (!membersByKey.has(key)) {
          membersByKey.set(key, {
            name: name,
            phone: phone,
            isAdmin: isAdmin
          });
        }
      }
    }

    // Check progress
    if (membersByKey.size === lastUniqueCount) {
      stableCount++;
    } else {
      stableCount = 0;
    }
    lastUniqueCount = membersByKey.size;

    // Scroll
    const before = scrollContainer.scrollTop;
    scrollContainer.scrollTop += Math.floor(scrollContainer.clientHeight * 0.4);
    await sleep(700);
    const after = scrollContainer.scrollTop;

    if (Math.abs(after - before) < 5) {
      stableCount++;
    } else {
      stableCount = Math.max(0, stableCount - 2);
    }

    round++;

    if (round % 20 === 0 || stableCount >= STABLE_LIMIT) {
      const pct = Math.min(100, Math.round((after / Math.max(1, scrollContainer.scrollHeight - scrollContainer.clientHeight)) * 100));
      console.log(`Round ${String(round).padStart(4)} | ${String(pct).padStart(3)}% | Members: ${String(membersByKey.size).padStart(4)} | Stable: ${stableCount}/${STABLE_LIMIT}`);
    }
  }

  console.log(`\n✅ Extraction complete!\n`);

  const membersArray = Array.from(membersByKey.values());

  if (membersArray.length === 0) {
    alert("⚠️ No members found!");
    return;
  }

  console.log(`Collected: ${membersArray.length} members with phone numbers\n`);

  // Create CSV
  const csv = [
    'Name,Phone,Is Admin',
    ...membersArray.map(m =>
      `"${m.name.replace(/"/g, '""')}","${m.phone}","${m.isAdmin ? 'Yes' : 'No'}"`
    )
  ].join('\n');

  // Create TXT
  const txt = membersArray
    .map(m => `${m.name}\n${m.phone}${m.isAdmin ? '\nGroup admin' : ''}`)
    .join('\n\n');

  // Download files
  const csvBlob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const csvUrl = URL.createObjectURL(csvBlob);
  const csvLink = document.createElement('a');
  csvLink.href = csvUrl;
  csvLink.download = `whatsapp_members_${Date.now()}.csv`;
  csvLink.click();
  URL.revokeObjectURL(csvUrl);

  await sleep(500);

  const txtBlob = new Blob([txt], { type: 'text/plain;charset=utf-8;' });
  const txtUrl = URL.createObjectURL(txtBlob);
  const txtLink = document.createElement('a');
  txtLink.href = txtUrl;
  txtLink.download = `whatsapp_members_${Date.now()}.txt`;
  txtLink.click();
  URL.revokeObjectURL(txtUrl);

  // Copy to clipboard
  try {
    await navigator.clipboard.writeText(csv);
    console.log("📋 CSV copied to clipboard!\n");
  } catch (e) {
    console.log("⚠️ Clipboard copy failed\n");
  }

  // Summary
  console.log('📊 Summary:');
  console.log(`  Total members: ${membersArray.length}`);
  console.log(`  Group admins: ${membersArray.filter(m => m.isAdmin).length}\n`);
  console.log('📄 First 10 members:');
  membersArray.slice(0, 10).forEach(m => {
    console.log(`  ${m.name} | ${m.phone}${m.isAdmin ? ' | ADMIN' : ''}`);
  });

  alert(`✅ Extracted ${membersArray.length} members!\n\n` +
        `• CSV and TXT files downloaded\n` +
        `• Check console for details`);
})();
