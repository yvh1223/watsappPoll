// WhatsApp Poll - Continuous Scroll & Collect ALL Data (Deduplicated)
// This will scroll through EVERYTHING and collect unique entries only
// For the "India number" poll (55 voters)

(async () => {
  console.clear();
  console.log("🔄 Continuous Scroll & Collect (India Numbers Poll) - Starting...\n");

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // Find container
  const scrollables = [...document.querySelectorAll('div')].filter(div => {
    const style = getComputedStyle(div);
    const text = div.textContent || '';
    const tsCount = (text.match(/at \d{1,2}:\d{2} [AP]M/g) || []).length;
    return /(auto|scroll)/.test(style.overflowY) &&
           div.scrollHeight > div.clientHeight + 500 &&
           tsCount > 5;
  });

  if (scrollables.length === 0) {
    alert("❌ Could not find poll container");
    return;
  }

  const panel = scrollables[0];
  console.log(`✅ Found container\n`);
  console.log("📜 This will take 1-2 minutes to scroll through everything\n");
  console.log("⏳ Please wait...\n");

  // Go to top first
  panel.scrollTop = 0;
  await sleep(2000);

  // Use Set to track unique entries by timestamp+name+phone combinations
  const uniqueEntries = new Set();
  let round = 0;
  let stableCount = 0;
  let lastUniqueCount = 0;

  // Scroll and collect
  while (stableCount < 25 && round < 250) {
    // Get current visible text
    const currentText = panel.innerText || panel.textContent || '';

    // Extract individual entries
    // Pattern: each entry ends with a timestamp like "10/24/2025 at 12:43 PM" or "Yesterday at 12:04 PM"
    const lines = currentText.split('\n');
    let currentEntry = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Skip poll question and vote count lines
      if (line.includes('votes') ||
          line === 'I stay in Dallas and active in this whatsapp grp.' ||
          line === 'I stay in Dallas, active but I use India number for this whatsapp grp.') {
        continue;
      }

      // Check if this line is a timestamp (marks end of an entry)
      // Patterns: "10/24/2025 at 12:43 PM", "Yesterday at 12:04 PM", "11/20/2025 at 7:21 PM"
      const timestampPattern = /^(\d{1,2}\/\d{1,2}\/\d{4}|Yesterday|Today) at \d{1,2}:\d{2} [AP]M$/;

      if (timestampPattern.test(line)) {
        currentEntry.push(line);

        // Only save if we have at least a timestamp (complete entry)
        if (currentEntry.length > 0) {
          // Create a unique key from the entire entry
          const entryKey = currentEntry.join('|||');
          uniqueEntries.add(entryKey);
        }

        currentEntry = [];
      } else {
        // This is part of the entry (name or phone number)
        currentEntry.push(line);
      }
    }

    // Scroll down
    const before = panel.scrollTop;
    panel.scrollTop += Math.floor(panel.clientHeight * 0.5);
    await sleep(700);
    const after = panel.scrollTop;

    // Check if scroll moved
    if (Math.abs(after - before) < 5) {
      stableCount++;
    } else {
      stableCount = 0;
    }

    // Check if we're getting new unique entries
    if (uniqueEntries.size === lastUniqueCount) {
      stableCount++;
    } else {
      stableCount = 0;
    }
    lastUniqueCount = uniqueEntries.size;

    round++;

    if (round % 10 === 0 || stableCount >= 25) {
      const pct = Math.min(100, Math.round((after / (panel.scrollHeight - panel.clientHeight)) * 100));
      console.log(`Round ${String(round).padStart(3)} | ${String(pct).padStart(3)}% | Collected ${String(uniqueEntries.size).padStart(4)} unique entries | Stable: ${stableCount}/25`);
    }
  }

  console.log(`\n✅ Collection complete!\n`);

  // Reconstruct the text from unique entries
  const allCollectedText = Array.from(uniqueEntries)
    .map(entry => entry.split('|||').join('\n'))
    .join('\n\n');

  // Count stats
  const timestampCount = (allCollectedText.match(/at \d{1,2}:\d{2} [AP]M/g) || []).length;
  const phoneCount = (allCollectedText.match(/\+\d{1,3}[\s\-]?\(?\d+\)?[\s\d\-]{7,}/g) || []).length;

  console.log(`📊 Collected:`);
  console.log(`   - ${uniqueEntries.size} unique entries`);
  console.log(`   - ${allCollectedText.length.toLocaleString()} characters`);
  console.log(`   - ${timestampCount} timestamps`);
  console.log(`   - ${phoneCount} phone numbers\n`);

  // Download as TXT
  const blob = new Blob([allCollectedText], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `whatsapp_poll_india_numbers_${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);

  console.log("✅ Deduplicated data downloaded as TXT file!\n");
  console.log("📝 Next steps:");
  console.log("   1. Open the TXT file");
  console.log("   2. Share it with me");
  console.log("   3. I'll extract all unique voters\n");

  // Also try to copy to clipboard
  try {
    await navigator.clipboard.writeText(allCollectedText);
    console.log("📋 Also copied to clipboard!\n");
  } catch (e) {
    console.log("⚠️ Clipboard copy failed (use downloaded file)\n");
  }

  alert(`✅ Data collection complete!\n\n` +
        `Collected:\n` +
        `• ${uniqueEntries.size} unique entries\n` +
        `• ${timestampCount} timestamps\n` +
        `• ${phoneCount} phone numbers\n` +
        `• ${allCollectedText.length.toLocaleString()} characters\n\n` +
        `Deduplicated TXT file downloaded!`);
})();
