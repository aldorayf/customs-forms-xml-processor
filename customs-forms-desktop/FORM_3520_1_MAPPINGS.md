# EPA Form 3520-1 Field Mappings

## Form Information
- **Form Name**: EPA Form 3520-1
- **Title**: Declaration Form - Importation of Motor Vehicles and Motor Vehicle Engines Subject to Federal Air Pollution Regulations
- **Template File**: `EPA_Form_3520-1.pdf`
- **Implementation**: `form-3520-1-pdf-filler.js`

## Overview
EPA Form 3520-1 is used for declaring the importation of motor vehicles and motor vehicle engines into the United States. This form must be submitted to U.S. Customs and Border Protection (CBP) for each motor vehicle imported, except for new vehicles imported by their original manufacturer that are covered by an EPA certificate of conformity.

## PDF Field Structure
The PDF template has limited fillable fields:
- **Checkboxes (10)**: For selecting import code/category
- **Text Fields (1)**: "Importer" field for importer information

Most data is filled using text overlay (drawText) at specific coordinates on the PDF.

## XML to PDF Field Mappings

### Description and Declaration Section

#### Box 1: Port Code
- **PDF Location**: Top section, first box
- **XML Source**: `PortEntry`
- **Data Type**: Text
- **Coordinates**: (72, height - 296)
- **Font Size**: 8pt

#### Box 2: Entry Date
- **PDF Location**: Top section, second box
- **XML Source**: `EntryDate`
- **Data Type**: Date (formatted as MM/DD/YYYY)
- **Coordinates**: (165, height - 296)
- **Font Size**: 8pt
- **Processing**: Converted from YYYY-MM-DD to MM/DD/YYYY format

#### Box 3: Customs Entry Number
- **PDF Location**: Top section, third box
- **XML Source**: `EntryNum`
- **Data Type**: Text
- **Coordinates**: (285, height - 296)
- **Font Size**: 8pt

#### Box 4: Vehicle Identification Number (VIN)
- **PDF Location**: Second row, spans most of width
- **XML Source**:
  - Primary: `PGAIDNumber/IDNumber` (validates length > 10)
  - Fallback: `VIN`
- **Data Type**: Text (alphanumeric, typically 17 characters)
- **Coordinates**: (72, height - 323)
- **Font Size**: 8pt
- **Max Width**: 450 points (with truncation if needed)
- **Processing**: Extracts VIN from PGAIDNumber element, validates length

#### Box 5: Manufacture Date
- **PDF Location**: Third row, first box
- **XML Source**:
  - Primary: `MfgDate`
  - Fallback: `YearMfg`
- **Data Type**: Date (MM/YYYY format)
- **Coordinates**: (72, height - 350)
- **Font Size**: 8pt

#### Box 6: Manufacturer (Make)
- **PDF Location**: Third row, second box
- **XML Source**:
  - Primary: Extracted from `OI_Desc` (first word after year)
  - Fallback: `MfgID`
- **Data Type**: Text
- **Coordinates**: (165, height - 350)
- **Font Size**: 8pt
- **Example**: "MINI" from "2015 MINI COOPER HARDTOP"

#### Box 7: Model
- **PDF Location**: Third row, third box
- **XML Source**:
  - Primary: Extracted from `OI_Desc` (all words after make)
  - Fallback: `Model`
- **Data Type**: Text
- **Coordinates**: (285, height - 350)
- **Font Size**: 8pt
- **Example**: "COOPER HARDTOP" from "2015 MINI COOPER HARDTOP"

### Names, Addresses, and Telephone Numbers Section

#### Box 10: Importer
- **PDF Location**: Large text box on left side
- **XML Source**: Multiple fields combined:
  - `ImpName` (Importer name)
  - `ImpAddrLin1` (Street address)
  - `ImpCity` (City)
  - `ImpState` (State)
  - `ImpZIP` (ZIP code)
- **Data Type**: Multi-line text
- **PDF Field**: "Importer" (fillable text field)
- **Format**:
  ```
  [Name]
  [Address]
  [City], [State] [ZIP]
  ```
- **Font**: Helvetica 8pt
- **Processing**: Updates field appearance with embedded font

#### Box 11: Owner
- **PDF Location**: Middle section
- **XML Source**: Uses Ultimate Consignee information:
  - `UltConsName` (Name)
  - `UltConsAddrLin1` (Address)
  - `UltConsCity` (City)
  - `UltConsState` (State)
  - `UltConsZIP` (ZIP code)
- **Data Type**: Multi-line text drawn on PDF
- **Coordinates**:
  - Name: (225, height - 440)
  - Address: (225, height - 452)
  - City/State/ZIP: (225, height - 464)
- **Font Size**: 8pt

#### Box 14: Date
- **PDF Location**: Signature section
- **XML Source**: Current date (auto-generated)
- **Data Type**: Date (MM/DD/YYYY)
- **Coordinates**: (420, height - 504)
- **Font Size**: 8pt
- **Processing**: Uses JavaScript `new Date()` at time of PDF generation

#### Box 15: Name, Company and Phone
- **PDF Location**: Bottom section
- **XML Source**: `ImpName`
- **Data Type**: Text
- **Coordinates**: (72, height - 520)
- **Font Size**: 8pt

### Import Code Checkboxes

The form automatically checks the appropriate checkbox based on the vehicle's import classification:

#### Code B - U.S. Certified
- **Checkbox**: "Check Box2"
- **Description**: Unmodified vehicle bearing a U.S. EPA emission control label

#### Code F - U.S. Certified, Catalyst Restoration
- **Checkbox**: "Check Box3"
- **Description**: U.S. certified vehicle requiring catalyst/oxygen sensor restoration

#### Code EE - Identical in All Material Respects (Default)
- **Checkbox**: "Check Box4"
- **Description**: Canadian vehicle or vehicle identical to U.S. EPA certified version
- **Default Selection**: Used as default if no other code determined

#### Code FF - Canadian "Identical" Models for Resale
- **Checkbox**: "Check Box5"
- **Description**: Canadian vehicle on EPA list of identical models, imported for resale/lease

#### Code M - Miscellaneous Exemption
- **Checkbox**: "Check Box6"
- **Description**: Canadian vehicle for permanent emigration or inheritance
- **Trigger**: OI_Desc contains "RETURNING U.S. SERVICE MEMBER"

#### Code E - Vehicle at Least 21 Years Old
- **Checkbox**: "Check Box7"
- **Description**: Vehicle at least 21 years old in original unmodified configuration

### Vehicle Information Extraction

The module includes a `getVehicleInfo()` helper function that extracts vehicle details:

```javascript
{
  vin: string,    // From PGAIDNumber/IDNumber or VIN field
  year: string,   // Parsed from OI_Desc
  make: string,   // Parsed from OI_Desc
  model: string   // Parsed from OI_Desc
}
```

**OI_Desc Parsing Logic**:
1. Split description by whitespace
2. First element = Year
3. Second element = Make
4. Remaining elements = Model

**Example**:
- Input: `"2015 MINI COOPER HARDTOP"`
- Output: `{ year: "2015", make: "MINI", model: "COOPER HARDTOP" }`

## Helper Functions

### formatDate(dateString)
Converts YYYY-MM-DD format to MM/DD/YYYY format:
- Input: "2020-08-01"
- Output: "08/01/2020"

### getXMLValue(xmlDoc, elementName)
Extracts first non-empty value from XML element:
- Searches all elements with given name
- Returns first element with text content
- Returns empty string if not found

### getAllXMLValues(xmlDoc, elementName)
Extracts all non-empty values from XML elements with the same name.

### getVehicleInfo(xmlDoc)
Extracts vehicle information from multiple sources:
- VIN: from PGAIDNumber/IDNumber or VIN field
- Year, Make, Model: parsed from OI_Desc field

### drawText(page, text, x, y, size, font, maxWidth)
Draws text on PDF page with optional truncation:
- Automatically truncates text if maxWidth specified
- Adds "..." if text is truncated
- Uses black color (rgb(0, 0, 0))

## Output Configuration

### Output Location
- **Directory**: `C:\Users\aldof\Documents\CustomsForms\`
- **Filename Format**: `Form_3520-1_[ShipperRef]_[timestamp].pdf`
- **Auto-open**: Yes (opens in default PDF viewer)

### Font Configuration
- **Primary Font**: Helvetica (Standard)
- **Bold Font**: Helvetica-Bold (Standard)
- **Font Size**: 8pt for all text fields
- **Text Color**: Black (RGB 0, 0, 0)

## Example Data Flow

### Input (XML):
```xml
<PortEntry>2704</PortEntry>
<EntryDate>2020-08-01</EntryDate>
<EntryNum>1092822-4</EntryNum>
<VIN>WMWXP7C58F2A59997</VIN>
<OI_Desc>2015 MINI COOPER HARDTOP</OI_Desc>
<ImpName>ALDO FABREGAS</ImpName>
<ImpAddrLin1>123 MAIN ST</ImpAddrLin1>
<ImpCity>MIAMI</ImpCity>
<ImpState>FL</ImpState>
<ImpZIP>33101</ImpZIP>
```

### Output (PDF Form 3520-1):
- Box 1: "2704"
- Box 2: "08/01/2020"
- Box 3: "1092822-4"
- Box 4: "WMWXP7C58F2A59997"
- Box 6: "MINI"
- Box 7: "COOPER HARDTOP"
- Box 10: "ALDO FABREGAS\n123 MAIN ST\nMIAMI, FL 33101"
- Box 14: [Today's date]
- Box 15: "ALDO FABREGAS"
- Checkbox: Code EE checked

## Known Limitations

1. **Limited Fillable Fields**: The PDF template has very few fillable form fields. Most data is overlaid using text drawing, which means:
   - Text cannot be edited in the PDF after generation
   - Positioning is based on fixed coordinates

2. **Import Code Detection**: Currently only detects Code M based on "RETURNING U.S. SERVICE MEMBER" in OI_Desc. Other codes use default Code EE.

3. **Coordinate-Based Positioning**: Text placement uses absolute coordinates, which may need adjustment if the PDF template changes.

4. **Single Page**: Form assumes single-page output. Long text fields may overflow.

## Testing Recommendations

1. Verify VIN extraction from PGAIDNumber element
2. Test date formatting from various XML date formats
3. Confirm vehicle info parsing from different OI_Desc formats
4. Validate importer information multi-line formatting
5. Test checkbox selection for different import codes
6. Verify PDF opens automatically after generation

## Related Files

- **PDF Filler Module**: `form-3520-1-pdf-filler.js`
- **Template**: `EPA_Form_3520-1.pdf`
- **IPC Handler**: `main.js` (line 454)
- **Renderer Function**: `renderer.js` (`generateForm3520_1PDF()`)
- **Preload API**: `preload.js` (`fillForm3520_1PDF()`)
