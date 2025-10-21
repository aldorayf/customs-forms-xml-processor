# Customs Forms Desktop Application

A high-performance desktop application for processing large volumes of customs XML files with unlimited storage capacity using SQLite database.

## Features

- ✅ **Unlimited Storage**: Handle 7.5 GB+ of XML files using SQLite database
- ✅ **Fast Search**: Instant searching through thousands of entries
- ✅ **Batch Processing**: Import entire folders of XML files
- ✅ **Smart Parsing**: Finds ShipperRefNum even when multiple instances exist
- ✅ **Form Generation**: Generate CBP Forms 3461, 3520-1, 7501, and HS-7
- ✅ **Cross-platform**: Works on Windows, Mac, and Linux

## System Requirements

- Windows 10/11, macOS 10.14+, or Linux
- Node.js 16 or higher
- 8 GB RAM recommended
- 10 GB free disk space for database

## Installation Instructions

### Step 1: Install Node.js

If you don't have Node.js installed:
1. Go to https://nodejs.org/
2. Download the LTS version
3. Run the installer

### Step 2: Install the Application

1. Open Command Prompt or Terminal
2. Navigate to the customs-forms-desktop folder:
```bash
cd C:\users\aldof\.cursor\awis_reg_doc_app\customs-forms-desktop
```

3. Install dependencies:
```bash
npm install
```

This will install all required packages including:
- Electron (desktop framework)
- better-sqlite3 (database)
- xml2js (XML parsing)

### Step 3: Run the Application

```bash
npm start
```

The application will open in a new window.

## Usage Guide

### Importing XML Files

**Method 1: Drag and Drop**
- Simply drag XML files or folders onto the drop zone

**Method 2: File Menu**
- Press `Ctrl+O` to select individual files
- Press `Ctrl+Shift+O` to import an entire folder

**Method 3: Click the Drop Zone**
- Click the drop zone to browse for files

### Searching for Entries

1. Enter the Shipper Reference Number in the search box
2. Press Enter or click Search
3. The app will find entries even with different formats (e.g., JP060522276 vs JP60522276)

### Database Management

- **View All Entries**: Click "List All" to see all imported entries
- **Clear Database**: Click "Clear Database" to remove all data (confirmation required)
- **Database Location**: Data is stored in:
  - Windows: `C:\Users\[username]\AppData\Roaming\customs-forms-desktop\`
  - Mac: `~/Library/Application Support/customs-forms-desktop/`
  - Linux: `~/.config/customs-forms-desktop/`

### Performance Tips

1. **Batch Imports**: Import large folders rather than individual files
2. **Regular Maintenance**: Clear old entries periodically if not needed
3. **SSD Recommended**: For best performance with 7.5 GB of data, use an SSD

## Building Executable (Optional)

To create a standalone .exe file that doesn't require Node.js:

```bash
npm run build-win
```

The executable will be created in the `dist` folder.

## Troubleshooting

### "Module not found" Error
```bash
npm install --force
```

### Database Locked Error
- Close all instances of the application
- Restart the application

### Slow Performance
- Check available disk space
- Consider moving database to SSD
- Clear unnecessary entries

### XML Files Not Found
- Ensure ShipperRefNum field exists in XML
- Check console (View → Toggle Developer Tools) for detailed errors

## Database Schema

The application stores data in SQLite with the following structure:

- **entries** table:
  - shipper_ref (unique identifier)
  - entry_num
  - imp_name, imp_num
  - ult_cons_name, ult_cons_num
  - port_entry, entry_date
  - total_value
  - xml_content (full XML)
  - file_name
  - timestamps

## Advantages Over Web Version

| Feature | Web Version | Desktop Version |
|---------|------------|-----------------|
| Storage Limit | ~500 MB | Unlimited |
| File Capacity | ~2,000 files | 100,000+ files |
| Performance | Browser limited | Native speed |
| Memory Usage | ~2-4 GB max | System RAM |
| Offline Access | Yes | Yes |
| Database | IndexedDB | SQLite |

## Support

For issues or questions:
1. Check the console for error messages (View → Toggle Developer Tools)
2. Review the README troubleshooting section
3. Database file location for backup: `%APPDATA%\customs-forms-desktop\customs_entries.db`

## License

MIT License - Free for commercial and personal use