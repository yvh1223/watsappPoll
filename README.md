# WhatsApp Poll Analysis Tools

Tools to extract WhatsApp poll results, group members, and analyze who didn't vote.

## Files

### Working Scripts

1. **`pollExtract.js`** - Extract poll results (main Dallas poll - 534 votes)
2. **`pollExtract_india_numbers.js`** - Extract India numbers poll results (55 votes)
3. **`extractMembers_fixed_final.js`** - Extract all group members with phone numbers
4. **`findNonVoters.js`** - Compare members vs voters to find who didn't vote

### Data Files

- **`whatsapp_members_*.txt`** - Extracted group members (963 members)
- **`whatsapp_poll_deduplicated_*.txt`** - Dallas active poll voters (492 voters)
- **`whatsapp_poll_india_numbers_*.txt`** - India numbers poll voters (53 voters)
- **`voting_analysis.csv`** - Complete analysis with voting status
- **`non_voters.txt`** - List of 418 members who didn't vote

## Usage

### Step 1: Extract Poll Results

#### For Main Poll (Dallas Active)
1. Open WhatsApp Web
2. Navigate to the poll with question: "I stay in Dallas and active in this whatsapp grp."
3. Click "View votes" or "Poll results"
4. Open browser console (F12)
5. Copy and paste `pollExtract.js` into console
6. Press Enter and wait (~3-4 minutes)
7. File `whatsapp_poll_deduplicated_*.txt` will download

#### For India Numbers Poll
1. Navigate to the poll with question: "I stay in Dallas, active but I use India number..."
2. Follow same steps as above but use `pollExtract_india_numbers.js`
3. File `whatsapp_poll_india_numbers_*.txt` will download

### Step 2: Extract Group Members

1. Open WhatsApp Web
2. Click on group name at top
3. Click "Search members" button
4. Open browser console (F12)
5. Copy and paste `extractMembers_fixed_final.js` into console
6. Press Enter and wait (~3-5 minutes for automatic scrolling)
7. Files will download:
   - `whatsapp_members_*.txt`
   - `whatsapp_members_*.csv`

**Note**: The script will automatically scroll through all members and extract phone numbers. It may take 3-5 minutes depending on group size.

### Step 3: Find Non-Voters

```bash
node findNonVoters.js
```

This will generate:
- **`voting_analysis.csv`** - Spreadsheet with all members and their voting status
- **`non_voters.txt`** - Text file with members who didn't vote

## Results Summary

- **Total Members**: 963
- **Poll 1 Voters** (Dallas active): 492
- **Poll 2 Voters** (India numbers): 53
- **Total Voters**: 545 (56.6%)
- **Non-Voters**: 418 (43.4%)

## How It Works

### Poll Extraction
- Scrolls through poll results automatically
- Extracts name + phone number + timestamp
- Deduplicates entries using phone number as unique key
- Handles multiple formats:
  - Name + Phone + Timestamp
  - Phone only + Timestamp
  - Name only + Timestamp

### Member Extraction
- Automatically scrolls through Search Members popup
- Extracts phone numbers and associated names
- Handles WhatsApp's virtual scrolling (loads members dynamically)
- Filters out chat history and UI elements
- Only captures actual group members

### Non-Voter Analysis
- Normalizes phone numbers (removes spaces, hyphens, parentheses)
- Compares all members against poll voters
- Identifies who voted in each poll
- Creates detailed analysis and non-voter list

## Troubleshooting

### Poll extraction gets duplicates
The scripts already handle deduplication. If you see duplicates in raw output, they're automatically removed in the final file.

### Member extraction only gets ~25 members
Make sure:
1. "Search members" popup is open (not just Group Info)
2. You're not accidentally closing the popup while script runs
3. Let the script run for full 3-5 minutes

### Member extraction includes chat messages
Use `extractMembers_fixed_final.js` - it filters out chat content and only extracts from the member list section.

### Script says "Could not find container"
1. Ensure the popup/view is fully loaded before running script
2. Try refreshing WhatsApp Web and reopening the view
3. Make sure you're on web.whatsapp.com (not desktop app)

## File Formats

### Poll Results Format
```
Name
Phone Number
Timestamp

Name
Phone Number
Timestamp
```

### Members Format
```
Name
Phone Number

Name
Phone Number
```

### Non-Voters Format
```
Name
Phone Number

Name
Phone Number
```

## Notes

- WhatsApp uses virtual scrolling, so scripts need to scroll and wait for content to load
- Phone numbers are normalized for comparison (all formatting removed)
- Saved contacts without visible phone numbers are not included in member extraction
- The scripts work in browser console only (not Node.js), except `findNonVoters.js` which is Node.js

## License

Personal use only.
