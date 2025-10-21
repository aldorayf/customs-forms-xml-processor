# Customs Forms XML Processor - Development Guidelines

## Project Overview
This project consists of TWO applications for processing XML files exported from CustomsNow ABI system and generating print-ready U.S. Customs and Border Protection (CBP) forms:

1. **Web Application** (`customs-forms-app.html`) - Browser-based, uses IndexedDB, suitable for up to ~500MB of XML files
2. **Desktop Application** (`customs-forms-desktop/`) - Electron-based, uses SQLite, can handle 7.5GB+ of XML files

Both applications allow users to search entries by Shipper Reference Number and generate four types of customs forms.

## Key Technologies

### Web Application
- **Frontend**: Pure HTML/CSS/JavaScript (no frameworks)
- **XML Processing**: Browser DOM API for XML parsing
- **Storage**: IndexedDB for persistence (replaced localStorage due to size limits)
- **Deployment**: Single HTML file, client-side only

### Desktop Application (NEW - Created 2025-09-29)
- **Framework**: Electron 27.3.11
- **Database**: SQLite (better-sqlite3) for unlimited storage
- **XML Processing**: xml2js for parsing
- **Platform**: Windows/Mac/Linux desktop app
- **Location**: `/customs-forms-desktop/` folder

## Recent Development Session Summary (2025-10-07) - CBP Forms 3461 & 7501 PDF Filling Enhancements

### Session Overview
This session focused on implementing CBP Form 3461 PDF filling (similar to Form 7501) and fixing/enhancing both forms based on user-provided templates and specifications.

### Major Changes

#### 1. CBP Form 3461 - Complete PDF Filler Implementation
Created complete PDF filling functionality for Form 3461 (Entry/Immediate Delivery) using the official fillable PDF template.

**Files Created:**
- `form-3461-pdf-filler.js` - PDF filling module for Form 3461
- `CBP_Form_3461.pdf` - Official template copied to project
- `FORM_3461_MAPPINGS.md` - Complete field mapping documentation

**Files Updated:**
- `main.js` - Added `fill-form-3461-pdf` IPC handler
- `renderer.js` - Added `generateForm3461PDF()` function
- `preload.js` - Added `fillForm3461PDF()` IPC method

**Key Features:**
- Extracts manufacturer info from `PGAEntity` with `EntityCode="MF"` (searches `Address1`, `City`, `State`, `ZIP`)
- Falls back to `EntLinEntity` if PGAEntity not found, then to `MfgID`
- All dates formatted as MM-DD-YYYY
- 8pt Helvetica font for all fields
- Auto-opens PDF after generation

**Form 3461 XML Field Mappings:**

*Header Fields:*
- Box 1: `PortEntry`
- Box 3: `ImpNum`
- Box 5: `EntryNum`
- Box 7: `InvValue`
- Box 9: `EntryType`
- Box 12: `PortUnlading`
- Box 16: `ImpVesselName`
- Box 18: `ShipperRefNum`
- DATE: Current date (auto-generated)

*Box 20 - Party Information:*
- Row 1 (Manufacturer): Name, Address1, City, State, ZIP from PGAEntity[EntityCode="MF"]
- Row 2 (Selling Party): `UltConsName`, `UltConsAddrLin1`, `UltConsCity`, `UltConsState`, `UltConsZIP`

*Box 21:*
- Row 2 (SSN field): `UltConsNum`

*Box 24:*
- HTS Code: `TarNum` (first value)
- Country of Origin: `CntryOrig`

*Shipping Information:*
- Box 28: `SCAC`
- Box 29: `ITNum`
- Box 30: `MastBillNum / HsBillNum` (combined format)
- Box 33: `VFTMnfstNum`
- Box 34: `ImpVesselName`
- Box 35: `EstDateArrvl` (formatted MM-DD-YYYY)

*Additional Fields:*
- Released Date: `RelDate` (formatted MM-DD-YYYY)
- Container: `ContainerNum`
- Weight: `GrossWt`
- Value: `InvValue`

#### 2. CBP Form 7501 - Enhancements and Fixes

**Changes Made:**

1. **Box 10 - Country of Origin**
   - Changed from `Country` to `CntryOrig`

2. **Vehicle Information Enhancement**
   - Added `getVehicleInfo()` function
   - Extracts year, make, model from `OI_Desc` field
   - Extracts VIN from `PGAIDNumber/IDNumber` (not generic IDNumber to avoid confusion with ImpNum)
   - Vehicle info appears after HTS code on same line
   - Format: `YEAR MAKE MODEL VIN` (e.g., "2015 MINI COOPER HARDTOP WMWXP7C58F2A59997")

3. **VIN Extraction Fix**
   - Initially extracted wrong IDNumber (was getting ImpNum "27-3201232")
   - Fixed to search specifically within `<PGAIDNumber>` element
   - Validates VIN length (>10 characters)
   - Ensures correct VIN is extracted (e.g., "WMWXP7C58F2A59997")

**Updated Line Items Format (Block 33 - Box 1):**
```
Line 1:
  USG0158347 HUSG0263495
  0.0000
  HTS: 9805.00.50
  2015 MINI COOPER HARDTOP WMWXP7C58F2A59997
  EPA FORM 3520-1 BOX B. RETURNING U.S. SERVICE MEMBER
  UNDER DD1252. FIRST VEHICLE, U.S. CITIZEN.
  Gross Weight: 1268.00
```

### Technical Implementation Details

#### Form 3461 Manufacturer Extraction Logic
```javascript
function getManufacturerInfo(xmlDoc) {
    // 1. Try PGAEntity with EntityCode="MF"
    // 2. Try EntLinEntity with EntityCode="MF" (fallback)
    // 3. Use MfgID as final fallback
    return { name, addr1, city, state, zip };
}
```

#### Form 7501 Vehicle Extraction Logic
```javascript
function getVehicleInfo(xmlDoc) {
    // Get VIN from PGAIDNumber/IDNumber specifically
    // Parse OI_Desc for year, make, model
    // Fallback to VIN field if needed
    return { year, make, model, vin };
}
```

### File Structure
```
customs-forms-desktop/
├── form-7501-pdf-filler.js         (Enhanced)
├── form-3461-pdf-filler.js         (NEW)
├── CBP_Form_7501.pdf               (Template)
├── CBP_Form_3461.pdf               (Template - NEW)
├── FORM_3461_MAPPINGS.md           (NEW)
├── main.js                         (Updated)
├── renderer.js                     (Updated)
└── preload.js                      (Updated)
```

### Output Location
Both forms save PDFs to: `C:\Users\aldof\Documents\CustomsForms\`
- Form 7501: `Form_7501_[ShipperRef]_[timestamp].pdf`
- Form 3461: `Form_3461_[ShipperRef]_[timestamp].pdf`

### Testing
- Form 3461: Fully implemented with all field mappings
- Form 7501: Enhanced with vehicle info and corrected VIN extraction
- Both forms auto-open in default PDF viewer after generation

### Known Issues / Future Work
- Form HS-7 (DOT NHTSA Vehicle Import Declaration) - To be implemented in next session
- Form 3520-1 (EPA) - Currently uses HTML generation, could be upgraded to PDF filling

---

## Recent Development Session Summary (2025-10-06) - CBP Form 7501 PDF Filling

### Major Breakthrough: PDF Form Filling Instead of HTML Recreation
User requested switching from HTML recreation to filling actual fillable PDF forms from CBP. This is a much more reliable approach that uses the exact official forms.

### Implementation Details

#### Libraries Installed
- **pdf-lib** - For reading and filling PDF forms
- **xmldom** - For XML parsing in Node.js main process

#### Key Files Created/Modified
1. **form-7501-pdf-filler.js** - Main PDF filling module
   - Location: `/customs-forms-desktop/form-7501-pdf-filler.js`
   - Reads fillable PDF template: `CBP_Form_7501.pdf`
   - Maps XML data to PDF form fields
   - Exports filled PDF to Documents/CustomsForms folder

2. **Updated main.js** - Added IPC handlers:
   - `fill-form-7501-pdf` - Processes XML and fills PDF
   - `open-pdf` - Opens generated PDF in default viewer

3. **Updated renderer.js** - Added async PDF generation:
   - `generateForm7501PDF()` function
   - Auto-opens PDF after generation
   - Shows file path in notification

4. **Updated preload.js** - Added IPC methods:
   - `fillForm7501PDF(xmlContent, outputFileName)`
   - `openPDF(filePath)`

#### PDF Template
- **File**: `7501_Template_Magay.pdf` (provided by user)
- **Location**: Copied to `/customs-forms-desktop/CBP_Form_7501.pdf`
- **Fields**: 53 fillable form fields extracted

#### XML to PDF Field Mappings

**Header Fields:**
- Block 1: `FilerCode` + `EntryNum` (space-separated)
- Block 2: `EntryType`
- Block 3: `EntrySummDate` (formatted MM-DD-YYYY)
- Block 4: `SuretyNum` + `SuretyCode`
- Block 5: `BondTypeCode`
- Block 6: `PortEntry`
- Block 7: `EntryDate` (formatted MM-DD-YYYY)
- Block 9 Mode: `ModeTrans`
- Block 9 Carrier: `Carrier`
- Block 10: `CntryOrig`
- Block 11: `ImpDate` (formatted MM-DD-YYYY)
- Block 12: `MastBillNum` (separate field)
- Block 13: `MfgID` (in combined field)
- Block 14: `ExpCntry`
- Block 15: `ExpDate` (formatted MM-DD-YYYY)
- Block 16: `ITNum`
- Block 17: `ITDate`
- Block 18: `MissingDocs`
- Block 19: `PortLading`
- Block 20: `PortUnlading`
- Block 25: `LocNGoods`
- Block 26: `UltConsNum`
- Block 27: `ImpNum`
- Block 28: `ShipperRefNum`

**Address Fields:**
- Block 29 (Ultimate Consignee):
  - Name: `UltConsName`
  - Street: `UltConsAddrLin1`
  - City: `UltConsCity`
  - State: `UltConsState`
  - Zipcode: `UltConsZIP`

- Block 30 (Importer):
  - Name: `ImpName`
  - Street: `ImpAddrLin1`
  - City: `ImpCity`
  - State: `ImpState`
  - Zipcode: `ImpZIP`

**Value Fields:**
- Block 36: `InvValue`
- Block 37: `TotCVD`
- Block 38: `GrandTotal`
- Block 39: `InvValue`
- Total Other Fees: `TotFees`
- Block 41: `TotCVD`
- Block 42: `GrandTotal`
- Block 43: `TotAdd`
- Block 44: `GrandTotal`
- Block 45: Today's date (auto-generated, MM-DD-YYYY)
- Block 47: `ShipperRefNum`

**Line Items (Block 33 - Box 1):**
- Only Line 1 data is included (user requested)
- Format:
  - Line 1:
  - MastBillNum HsBillNum
  - CI_Qty CI_UOM
  - HTS: TarNum
  - Year Make Model VIN (on same line - parsed from OI_Desc and IDNumber)
  - Description
  - Gross Weight: GrossWt

#### Special Formatting Rules
1. **Date Format**: All dates converted to MM-DD-YYYY format
2. **Font Size**: All fields set to 8pt font (using Helvetica)
3. **Line Items**: Only first line item included (not all items)
4. **Box 45 Date**: Always uses today's date (not from XML)
5. **Field Length**: Automatically truncates values exceeding field max length

#### Helper Functions
- `formatDate(dateString)` - Converts dates to MM-DD-YYYY
- `safeSetText(form, fieldName, value, fontSize, font)` - Sets text with font size control
- `getXMLValue(xmlDoc, elementName)` - Extracts first non-empty XML value
- `getAllXMLValues(xmlDoc, elementName)` - Extracts all values from XML
- `getVehicleInfo(xmlDoc)` - Parses OI_Desc for year/make/model and extracts VIN from IDNumber (or VIN field)

#### Error Handling
- Template path checking (tries multiple locations)
- Font embedding with StandardFonts.Helvetica
- Field length validation and truncation
- Warning messages for missing/invalid fields

#### Output Location
- PDFs saved to: `C:\Users\aldof\Documents\CustomsForms\`
- Filename format: `Form_7501_[ShipperRef]_[timestamp].pdf`
- Auto-opens in default PDF viewer after generation

### Issues Resolved During Session

1. **IPC Handler Not Registered**: Fixed by lazy-loading pdf-lib module
2. **Template Path Issues**: Updated to use Windows paths instead of WSL paths
3. **Font Size Too Large**: Implemented font size 8 with proper font embedding
4. **Box 12/13 Separation**: Updated to use separate fields after user provided corrected template
5. **Line Items**: Limited to Line 1 only per user request

### Testing
- Tested with sample XML: `Entry 1092822-4 JP20496806 2020_08_01.xml`
- Successfully generates 1.8MB PDFs
- All fields populate correctly with proper formatting

## Recent Development Session Summary (2025-09-29)

### Major Changes Made
1. **Fixed ShipperRefNum Extraction** - Now checks ALL ShipperRefNum elements in XML files and uses first non-empty value (many XML files have multiple ShipperRefNum fields with only one containing data)
2. **Storage Evolution**:
   - Started with localStorage (hit 5-10MB limit)
   - Upgraded to IndexedDB for web app (can handle ~500MB)
   - Created Electron desktop app with SQLite for 7.5GB+ datasets
3. **Reference Number Normalization** - Handles variations like JP060522276 vs JP60522276 automatically
4. **Desktop App Created** - Full Electron application in `/customs-forms-desktop/` folder with:
   - SQLite database for unlimited storage
   - Batch import for entire folders
   - Native file system access
   - Better performance than web version

### Critical XML Processing Fix
The XML files often have MULTIPLE ShipperRefNum elements, with only one containing actual data:
```xml
<ShipperRefNum xml:space="preserve">                    </ShipperRefNum>  <!-- Empty -->
<ShipperRefNum xml:space="preserve">                    </ShipperRefNum>  <!-- Empty -->
<ShipperRefNum>KJ20106217          </ShipperRefNum>  <!-- Has value -->
```
The code now iterates through ALL ShipperRefNum elements to find the first non-empty value.

### Desktop App Installation
```bash
cd C:\users\aldof\.cursor\awis_reg_doc_app\customs-forms-desktop
npm install
npm start
```
Note: Must use Windows Command Prompt, not WSL. Requires Node.js 16+.

## Recent Development Session Summary (2025-08-19)

### Issues Resolved
1. **Fixed stray code display** - Removed CBP Form 7501 template code that was appearing at the top of the webpage
2. **File structure cleaned** - Consolidated all code into proper HTML structure starting with DOCTYPE

### CBP Form 7501 Major Updates
The form was completely redesigned to match the official CBP template exactly:

#### Header Section
- Added DHS logo (SVG) to top left corner
- Reduced header size for compact layout
- Fixed "Team: CBA PAPERLESS" positioning to avoid overlapping with box 7
- Positioned OMB approval information correctly

#### Form Fields (Boxes 1-26)
- Properly structured all field boxes with correct numbering and labels
- Fixed data mapping from XML elements to form fields
- Added "Shipper Reference No.:" to Box 25 as required
- Corrected City/State/Zip formatting in boxes 25 and 26

#### Line Items Section (Boxes 27-34)
- Completely restructured the merchandise table
- Fixed column headers and widths
- Corrected data placement for:
  - Line numbers
  - Description of merchandise
  - HTSUS numbers
  - Quantities and values
  - Duty calculations
- Added proper bill section (Master/House/Subhouse/Quantity)

#### Totals Section (Boxes 35-40)
- Reorganized layout to match official template
- Created proper CBP USE ONLY section
- Fixed placement of duty, tax, and other fee calculations
- Aligned TOTALS column correctly

#### Declaration and Signature (Boxes 36-43)
- Box 36: Created separate declaration box with increased font size (8px)
- Box 41: Properly spaced field headers (Name, Title, Signature, Date) with data below
- Box 42: Broker information positioned correctly
- Box 43: Created as separate box adjacent to box 42

#### Print Optimization
- Ensured single-page output
- Reduced padding and margins
- Optimized font sizes for readability while maintaining compact layout
- Set up proper print CSS to hide UI elements

### Key XML Mappings Used
- Entry Number: `EntryNum`
- Filer Code: `FilerCode`
- Entry Type: `EntryType`
- Summary Date: `EntrySummDate`
- Port Entry: `PortEntry`
- Importer Name/Address: `ImpName`, `ImpAddrLin1`, `ImpCity`, `ImpState`, `ImpZIP`
- Consignee Info: `UltConsName`, `UltConsNum`, `UltConsAddrLin1`
- Shipper Reference: `ShipperRefNum`
- Bill Numbers: `MastBillNum`, `HsBillNum`, `SubHsBillNum`
- Values: `TotEntVal`, `Duty`, `TotEstDuty`, `TotEstTax`
- Tariff: `TarNum`
- Weights: `GrossWt`, `Quantity`
- Vehicle Info: `VIN`, `OI_Desc` (parsed for year/make/model)

### Testing Notes
- Form successfully generates from XML data
- Prints on single page as required
- All data fields populate correctly
- Form layout matches official CBP Form 7501 template

## Critical Business Logic

### XML Data Structure
The application expects XML files with CustomsNow export structure containing:
- `ShipperRefNum` - Primary search field (CRITICAL)
- `EntryNum` - CBP entry number
- `ImpName`, `ImpNum`, `ImpAddrLin1` - Importer information
- `UltConsName`, `UltConsNum`, `UltConsAddrLin1` - Ultimate consignee details
- `PortEntry`, `PortUnlading` - Port codes
- `TarNum` - HTS tariff numbers
- `MastBillNum` - Master bill of lading
- `TotEntVal` - Total entered value

### Forms Generated
1. **CBP Form 3461** - Entry/Immediate Delivery
2. **EPA Form 3520-1** - Environmental Protection Declaration
3. **CBP Form 7501** - Entry Summary
4. **DOT Form HS-7** - NHTSA Vehicle Import Declaration

## Development Standards

### Code Style
- Use vanilla JavaScript (ES6+)
- Keep all code in single HTML file
- Use descriptive variable names
- Comment complex form field mappings

### Form Formatting Rules
- **Font**: Arial family only
- **Font sizes**: 7-11px to match official forms
- **Data display**: Black text (normal or bold)
- **Layout**: HTML tables for precise positioning
- **Print**: Hide UI elements, maintain form layout

### Testing Requirements
Before any changes:
1. Test XML file upload functionality
2. Verify search by Shipper Reference Number
3. Test all four form generation buttons
4. Verify print layout matches official forms
5. Test with multiple XML files loaded

## Common Tasks

### Adding New Form Fields
1. Locate the form generation function (e.g., `generateForm3461()`)
2. Find the corresponding XML element selector
3. Add the field mapping using `querySelector`
4. Update the HTML table structure if needed

### Modifying Search Functionality
The search uses `ShipperRefNum` as the primary key. To modify:
1. Update the `searchEntry()` function
2. Modify the XML query selector if changing search field
3. Update error messages for user feedback

### Updating Form Layouts
1. Reference official CBP form PDFs for accuracy
2. Maintain table-based layout structure
3. Use inline styles for form-specific formatting
4. Test print preview after changes

## Critical Functions

### XML Processing
```javascript
// Parser initialization
const parser = new DOMParser();
const xmlDoc = parser.parseFromString(xmlText, "text/xml");

// Data extraction pattern
const value = xmlDoc.querySelector("ElementName")?.textContent || "";
```

### Form Population Pattern
```javascript
function generateFormXXXX(entryData) {
    const value = entryData.querySelector("XMLElement")?.textContent || "";
    // Populate HTML elements
    document.getElementById("fieldId").textContent = value;
}
```

## Debugging Tips

### Common Issues
1. **Empty forms**: Check XML element names match selectors
2. **Print issues**: Verify print CSS rules are applied
3. **Search failures**: Confirm ShipperRefNum exists in XML
4. **Missing data**: Use console.log to trace XML parsing

### Console Commands for Debugging
```javascript
// Check loaded entries
console.log(window.loadedEntries);

// Inspect specific entry
console.log(window.loadedEntries.get("SHIPPER_REF_HERE"));

// List all shipper references
console.log(Array.from(window.loadedEntries.keys()));
```

## Security Considerations
- All processing is client-side (no server communication)
- No external dependencies or CDNs
- XML files remain in browser memory only
- No data persistence or external API calls

## Deployment
The application is a single HTML file. To deploy:
1. Save the HTML file
2. Open directly in browser (no server required)
3. Works offline once loaded

## Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Requires JavaScript enabled

## Performance Optimization
- XML files are parsed once and stored in memory
- Use Map for O(1) entry lookups
- Minimize DOM manipulation in loops
- Clear previous forms before generating new ones

## Future Enhancement Opportunities
- Add PDF export capability
- Implement data validation
- Add batch processing
- Create form templates
- Add local storage for preferences
- Implement keyboard shortcuts

## Testing Checklist
- [ ] Upload single XML file
- [ ] Upload multiple XML files
- [ ] Search with valid Shipper Reference
- [ ] Search with invalid reference
- [ ] Generate each form type individually
- [ ] Use "Print All Forms" button
- [ ] Verify print layout (Ctrl+P)
- [ ] Test with missing XML fields
- [ ] Verify error messages display correctly
- [ ] Test browser back/forward navigation

## Important Notes
- Forms replicate official CBP formats but are not official submissions
- Users must verify all data before official use
- This tool is for data retrieval and printing only
- Does not communicate with CBP systems
- Maintain compliance with customs regulations

## Known Issues to Address (for next session)

### Document Printing Layout Issues
1. **Form Generation**: The desktop app needs the form generation functions implemented (currently just console.log placeholders)
2. **Print Layout**: Forms need to be optimized for printing:
   - Single page per form
   - Proper margins and page breaks
   - Hide UI elements during print
   - Ensure official CBP form layout is maintained
3. **Form Templates**: Need to copy form generation code from web app to desktop app
4. **Print Preview**: Add proper print preview functionality

### Form Generation Status
- Web app (`customs-forms-app.html`): Has full form generation for all 4 forms
- Desktop app (`customs-forms-desktop/`): Has database and search working, but form generation functions need implementation

## Contact for Questions
Document any issues or questions in code comments for future developers.