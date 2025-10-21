# CBP Form 3461 - XML to PDF Field Mappings

## Updated: 2025-10-07

This document describes all XML field mappings for the CBP Form 3461 PDF filler.

## Header Fields

| PDF Field | XML Element | Notes |
|-----------|-------------|-------|
| 1 Port of Entry | PortEntry | Port code |
| 3 IMPORTER NUMBER | ImpNum | Importer number |
| 5 ENTRY NUMBER | EntryNum | Entry number |
| 7 ENTRY VALUE | InvValue | Invoice value |
| 9 ENTRY TYPE | EntryType | Entry type code |
| 12 PORT OF UNLADING | PortUnlading | Port of unlading |
| 16 CONVEYANCE NAME/FTZ ZONE ID | ImpVesselName | Importing vessel name |
| 18 REFERENCE ID NUMBER | ShipperRefNum | Shipper reference (up to 50 chars) |
| DATE | (current date) | Auto-generated MM-DD-YYYY |

## Box 20 - Party Information (4 Rows)

### Row 1: Manufacturer (with "Manufacture" box checked)
| PDF Field | XML Source | Notes |
|-----------|------------|-------|
| 20 Manufacturer Name | PGAEntity[EntityCode="MF"]/Name OR MfgID | Manufacturer name |
| 20 Manufacturer Street | PGAEntity[EntityCode="MF"]/Address1 | Manufacturer street address |
| 20 Manufacturer City | PGAEntity[EntityCode="MF"]/City | Manufacturer city |
| 20 Manufacturer State | PGAEntity[EntityCode="MF"]/State | Manufacturer state |
| 20 Manufacturer Zipcode | PGAEntity[EntityCode="MF"]/ZIP | Manufacturer ZIP code |

### Row 2, 3, 4: Selling Party (with "Selling Party" box checked)
| PDF Field | XML Element | Notes |
|-----------|-------------|-------|
| Selling Party Name | UltConsName | Ultimate consignee name |
| 20 Selling Party Street | UltConsAddrLin1 | Ultimate consignee street |
| 20 Selling Party City | UltConsCity | Ultimate consignee city |
| 20 Selling Party State | UltConsState | Ultimate consignee state |
| 20 Selling Party Zipcode | UltConsZIP | Ultimate consignee ZIP |

## Box 21 - SSN/IRS Fields
| PDF Field | XML Element | Notes |
|-----------|-------------|-------|
| CBP Assigned SSN IRS | UltConsNum | Ultimate consignee number (Row 2 where Selling Party is checked) |

## Box 24 - Line 1 Information
| PDF Field | XML Element | Notes |
|-----------|-------------|-------|
| 1 (HTS Code) | TarNum | First HTS tariff number |
| COUNTRY OF ORIGIN | CntryOrig | Country of origin |

## Shipping Information
| PDF Field | XML Element | Notes |
|-----------|-------------|-------|
| 28 SCAC/CARRIER ID | SCAC | Standard Carrier Alpha Code |
| 29 INBOND NUMBER | ITNum | In-bond number |
| 30 BOL NUMBER | MastBillNum / HsBillNum | Format: "MastBillNum / HsBillNum" |
| 33 VOYAGE/FLT/TRIP | VFTMnfstNum | Voyage/Flight/Trip manifest number |
| 34 CONVEYANCE | ImpVesselName | Importing vessel name |
| 35 ARRIVAL DATE | EstDateArrvl | Estimated date of arrival (MM-DD-YYYY) |

## Additional Fields
| PDF Field | XML Element | Notes |
|-----------|-------------|-------|
| RELEASED DATE | RelDate | Release date (MM-DD-YYYY) |
| CONTAINER NUMB | ContainerNum | Container number |
| WEIGHT | GrossWt | Gross weight |
| VALUE | InvValue | Invoice value |

## Date Format
All dates are formatted as **MM-DD-YYYY**

## Font Settings
- All fields use **Helvetica** font at **8pt** size
- Field values are automatically truncated if they exceed maximum field length

## Special Logic

### Manufacturer Information
The system first attempts to find manufacturer entity with `EntityCode="MF"` in the `PGAEntity` XML structure:
```xml
<PGAEntity>
    <EntityCode>MF</EntityCode>
    <Name>Manufacturer Name</Name>
    <Address1>Street Address</Address1>
    <City>City</City>
    <State>State</State>
    <ZIP>ZIP Code</ZIP>
</PGAEntity>
```

If not found in `PGAEntity`, it searches `EntLinEntity` with the same structure, then falls back to using the `MfgID` field for the manufacturer name.

### B/L Number Formatting
The BOL number combines Master Bill and House Bill numbers:
- If both exist: "MastBillNum / HsBillNum"
- If only Master exists: "MastBillNum"
- If only House exists: "HsBillNum"

## Output Location
PDFs are saved to: `C:\Users\aldof\Documents\CustomsForms\`

Filename format: `Form_3461_[ShipperRef]_[timestamp].pdf`

## Implementation Notes
- Missing fields are handled gracefully with empty strings
- All field assignments include error handling
- PDF automatically opens in default viewer after generation
