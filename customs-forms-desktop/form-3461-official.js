// CBP Form 3461 - Official 3-Page Version (7/21)
function generateForm3461Official(xmlDoc) {
    const getXMLValue = (selector) => {
        const element = xmlDoc.querySelector(selector);
        return element ? element.textContent.trim() : '';
    };

    // Helper function to format dates as MM/DD/YYYY
    const formatDate = (dateString) => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            return (date.getMonth() + 1).toString().padStart(2, '0') + '/' +
                   date.getDate().toString().padStart(2, '0') + '/' +
                   date.getFullYear();
        } catch {
            return dateString;
        }
    };

    // Create new window for the form
    const formWindow = window.open('', '_blank');

    // Start building the HTML document
    formWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>CBP Form 3461 - Entry/Immediate Delivery</title>
            <style>
                @page {
                    size: 8.5in 11in;
                    margin: 0.3in;
                }

                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }

                body {
                    font-family: Arial, Helvetica, sans-serif;
                    font-size: 10px;
                    line-height: 1.2;
                    color: #000;
                }

                .page {
                    width: 8.5in;
                    min-height: 11in;
                    padding: 0.3in;
                    margin: 0 auto;
                    background: white;
                    page-break-after: always;
                    position: relative;
                }

                .page:last-child {
                    page-break-after: avoid;
                }

                @media print {
                    .no-print { display: none !important; }
                    body { margin: 0; }
                    .page {
                        margin: 0;
                        padding: 0.3in;
                        page-break-after: always;
                    }
                }

                .header {
                    text-align: center;
                    margin-bottom: 10px;
                }

                .header-logo {
                    width: 50px;
                    height: 50px;
                    display: inline-block;
                    vertical-align: middle;
                    margin-right: 10px;
                }

                .header-text {
                    display: inline-block;
                    vertical-align: middle;
                }

                .header-title {
                    font-size: 14px;
                    font-weight: bold;
                    margin-bottom: 3px;
                }

                .header-subtitle {
                    font-size: 11px;
                }

                .header-cfr {
                    font-size: 9px;
                    margin-top: 3px;
                }

                .omb-info {
                    position: absolute;
                    right: 0.3in;
                    top: 0.3in;
                    text-align: right;
                    font-size: 8px;
                    line-height: 1.3;
                }

                .section-header {
                    background: #d0d0d0;
                    padding: 2px 4px;
                    font-weight: bold;
                    font-size: 10px;
                    border: 1px solid #000;
                    margin-top: 5px;
                    margin-bottom: 3px;
                }

                .field-group {
                    display: flex;
                    gap: 3px;
                    margin-bottom: 3px;
                }

                .field {
                    border: 1px solid #000;
                    padding: 2px 4px;
                    flex: 1;
                    min-height: 35px;
                    position: relative;
                }

                .field-label {
                    font-size: 9px;
                    font-weight: bold;
                    margin-bottom: 2px;
                }

                .field-value {
                    font-size: 10px;
                    margin-top: 3px;
                }

                .checkbox-group {
                    display: inline-block;
                    margin-right: 15px;
                }

                input[type="checkbox"] {
                    width: 12px;
                    height: 12px;
                    margin-right: 3px;
                    vertical-align: middle;
                }

                label {
                    font-size: 9px;
                    vertical-align: middle;
                }

                .party-table {
                    width: 100%;
                    margin-top: 5px;
                }

                .party-row {
                    display: flex;
                    border: 1px solid #000;
                    margin-bottom: 3px;
                }

                .party-type {
                    width: 120px;
                    border-right: 1px solid #000;
                    padding: 3px;
                    font-size: 9px;
                }

                .party-info {
                    flex: 1;
                    padding: 3px;
                    font-size: 9px;
                }

                .party-id {
                    width: 150px;
                    border-left: 1px solid #000;
                    padding: 3px;
                    font-size: 9px;
                }

                .line-item {
                    border: 1px solid #000;
                    margin-bottom: 5px;
                    padding: 3px;
                }

                .certification-box {
                    border: 1px solid #000;
                    padding: 5px;
                    margin-top: 5px;
                }

                .signature-row {
                    display: flex;
                    gap: 20px;
                    margin-top: 10px;
                }

                .signature-field {
                    flex: 1;
                }

                .signature-line {
                    border-bottom: 1px solid #000;
                    margin-top: 20px;
                    margin-bottom: 3px;
                }

                .cbp-use-box {
                    border: 1px solid #000;
                    padding: 5px;
                    min-height: 80px;
                }

                .footer {
                    position: absolute;
                    bottom: 0.3in;
                    left: 0.3in;
                    right: 0.3in;
                    text-align: center;
                    font-size: 9px;
                }

                .print-btn {
                    position: fixed;
                    top: 10px;
                    right: 10px;
                    padding: 10px 20px;
                    background: #2c3e50;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    z-index: 1000;
                }

                .print-btn:hover {
                    background: #34495e;
                }
            </style>
        </head>
        <body>
            <button class="print-btn no-print" onclick="window.print()">Print Form</button>

            <!-- Page 1 -->
            <div class="page">
                <!-- OMB Control Info -->
                <div class="omb-info">
                    OMB CONTROL NUMBER: 1651-0024<br>
                    EXPIRATION DATE: 11/30/2025
                </div>

                <!-- Header -->
                <div class="header">
                    <img class="header-logo" src="cbp-seal.png" alt="CBP Seal" style="width: 60px; height: 60px;">
                    <div class="header-text">
                        <div class="header-title">DEPARTMENT OF HOMELAND SECURITY</div>
                        <div class="header-subtitle">U.S. Customs and Border Protection</div>
                        <div class="header-title" style="margin-top: 5px;">ENTRY/IMMEDIATE DELIVERY</div>
                        <div class="header-cfr">19 CFR 142.3, 142.16, 142.22, 142.24, 149.3</div>
                    </div>
                </div>

                <!-- HEADER INFORMATION Section -->
                <div class="section-header">HEADER INFORMATION</div>

                <!-- Row 1: Port, Bond Type, Importer Number -->
                <div class="field-group">
                    <div class="field" style="flex: 2;">
                        <div class="field-label">1. PORT OF ENTRY:</div>
                        <div class="field-value">${getXMLValue('PortEntry') || 'LOS ANGELES, CA - 2704'}</div>
                    </div>
                    <div class="field">
                        <div class="field-label">2. BOND TYPE:</div>
                        <div style="margin-top: 5px;">
                            <div class="checkbox-group">
                                <label><input type="checkbox"> Single Transaction Bond</label>
                            </div>
                            <div class="checkbox-group">
                                <label><input type="checkbox" checked> Continuous Bond</label>
                            </div>
                            <div class="checkbox-group">
                                <label><input type="checkbox"> No Bond Required</label>
                            </div>
                        </div>
                    </div>
                    <div class="field">
                        <div class="field-label">3. IMPORTER NUMBER:</div>
                        <div style="margin-top: 5px;">
                            <label><input type="checkbox" checked> IRS</label>
                            <label><input type="checkbox"> SSN</label>
                            <label><input type="checkbox"> CBP Assigned</label>
                        </div>
                        <div class="field-value">${getXMLValue('ImpNum') || '27-320123200'}</div>
                    </div>
                </div>

                <!-- Row 2: Importer Name and Address -->
                <div class="field-group">
                    <div class="field" style="flex: 3;">
                        <div class="field-label">4. IMPORTER NAME AND ADDRESS:</div>
                        <div class="field-value">
                            Name (Last, First, Middle Initial): ${getXMLValue('ImpName') || 'ALL WAYS INTERNATIONAL SHIPPING'}<br>
                            Street Address: ${getXMLValue('ImpAddrLin1') || '6610 TRIBUTARY ST. SUITE 102'}<br>
                            City: ${getXMLValue('ImpCity') || 'BALTIMORE'}
                            State: ${getXMLValue('ImpState') || 'MD'}
                            Zip Code: ${getXMLValue('ImpZIP') || '21224'}
                        </div>
                    </div>
                </div>

                <!-- Row 3: Entry Number, Bond Value, Entry Value, CES -->
                <div class="field-group">
                    <div class="field">
                        <div class="field-label">5. ENTRY NUMBER:</div>
                        <div class="field-value">${getXMLValue('EntryNum') || '9TN 11950722'}</div>
                    </div>
                    <div class="field">
                        <div class="field-label">6. BOND VALUE:</div>
                        <div class="field-value"></div>
                    </div>
                    <div class="field">
                        <div class="field-label">7. ENTRY VALUE:</div>
                        <div class="field-value">${getXMLValue('TotEntVal') || '22475'}</div>
                    </div>
                    <div class="field" style="flex: 0.5;">
                        <div class="field-label">8. CES:</div>
                        <div class="field-value"></div>
                    </div>
                </div>

                <!-- Row 4: Entry Type, Originating WHSE, Surety Code -->
                <div class="field-group">
                    <div class="field">
                        <div class="field-label">9. ENTRY TYPE:</div>
                        <div class="field-value">${getXMLValue('EntryType') || '11'}</div>
                    </div>
                    <div class="field" style="flex: 2;">
                        <div class="field-label">10. ORIGINATING WHSE ENTRY NUMBER (For Entry Type 22 Only):</div>
                        <div class="field-value"></div>
                    </div>
                    <div class="field">
                        <div class="field-label">11. SURETY CODE:</div>
                        <div class="field-value">${getXMLValue('SuretyCode') || ''}</div>
                    </div>
                </div>

                <!-- Row 5: Port of Unlading, Mode of Transportation, Location of Goods -->
                <div class="field-group">
                    <div class="field">
                        <div class="field-label">12. PORT OF UNLADING:</div>
                        <div class="field-value">${getXMLValue('PortUnlading') || 'LOS ANGELES, CA - 2704'}</div>
                    </div>
                    <div class="field">
                        <div class="field-label">13. MODE OF TRANSPORTATION:</div>
                        <div style="margin-top: 3px;">
                            <label><input type="checkbox"> Air</label>
                            <label><input type="checkbox" checked> Ocean</label>
                            <label><input type="checkbox"> Rail</label>
                            <label><input type="checkbox"> Truck</label><br>
                            <label><input type="checkbox"> Hand Carry</label>
                            <label><input type="checkbox"> Pipeline</label>
                            <label><input type="checkbox"> Other</label>
                        </div>
                    </div>
                    <div class="field" style="flex: 1.5;">
                        <div class="field-label">14. LOCATION OF GOODS (FIRMS):</div>
                        <div class="field-value">${getXMLValue('LocnGoods') || 'FENIX MARINE SERVICES, LTD. - Y257'}</div>
                    </div>
                </div>

                <!-- Row 6: G.O. Number, Conveyance Name -->
                <div class="field-group">
                    <div class="field">
                        <div class="field-label">15. G.O. NUMBER:</div>
                        <div class="field-value"></div>
                    </div>
                    <div class="field" style="flex: 2;">
                        <div class="field-label">16. CONVEYANCE NAME/FTZ ZONE ID:</div>
                        <div class="field-value">${getXMLValue('VesselName') || 'APL ISLANDER'}</div>
                    </div>
                </div>

                <!-- HEADER REFERENCE INFORMATION Section -->
                <div class="section-header">HEADER REFERENCE INFORMATION</div>

                <div class="field-group">
                    <div class="field">
                        <div class="field-label">17. REFERENCE ID CODE:</div>
                        <div class="field-value"></div>
                    </div>
                    <div class="field" style="flex: 3;">
                        <div class="field-label">18. REFERENCE ID NUMBER (max of 50 characters):</div>
                        <div class="field-value">${getXMLValue('ShipperRefNum') || 'TAP0819501/BALTIMORE (CO/CO)'}</div>
                    </div>
                </div>

                <!-- HEADER PARTIES Section -->
                <div class="section-header">HEADER PARTIES (MUST APPLY TO ENTIRE ENTRY; IF NOT, SKIP TO LINE INFORMATION)</div>

                <!-- Party 1 -->
                <div class="party-row">
                    <div class="party-type">
                        <div class="field-label">19. HEADER PARTY TYPE:</div>
                        <label><input type="checkbox"> Manufacturer</label><br>
                        <label><input type="checkbox"> Consignee</label><br>
                        <label><input type="checkbox"> Buying Party</label><br>
                        <label><input type="checkbox" checked> Selling Party</label>
                    </div>
                    <div class="party-info">
                        <div class="field-label">20. HEADER PARTY TYPE NAME (Last, First, Middle Initial) AND ADDRESS:</div>
                        <div>Name: ${getXMLValue('UltConsName') || 'CLEVELAND JAREN'}</div>
                        <div>Street Address: ${getXMLValue('UltConsAddrLin1') || '4136 GRAYFIELD LN'}</div>
                        <div>City: ${getXMLValue('UltConsCity') || 'ORANGE PARK'}
                             State: ${getXMLValue('UltConsState') || 'FL'}
                             Zip Code: ${getXMLValue('UltConsZIP') || '32065'}</div>
                    </div>
                    <div class="party-id">
                        <div class="field-label">21. HEADER ID # (if applicable):</div>
                        <label><input type="checkbox"> IRS</label><br>
                        <label><input type="checkbox" checked> SSN</label><br>
                        <label><input type="checkbox"> CBP Assigned</label><br>
                        <div style="margin-top: 5px;">${getXMLValue('UltConsNum') || '259-71-2539'}</div>
                    </div>
                </div>

                <!-- Party 2 -->
                <div class="party-row">
                    <div class="party-type">
                        <label><input type="checkbox"> Manufacturer</label><br>
                        <label><input type="checkbox" checked> Consignee</label><br>
                        <label><input type="checkbox"> Buying Party</label><br>
                        <label><input type="checkbox"> Selling Party</label>
                    </div>
                    <div class="party-info">
                        <div>Name: ${getXMLValue('UltConsName') || 'CLEVELAND JAREN'}</div>
                        <div>Street Address: ${getXMLValue('UltConsAddrLin1') || '4136 GRAYFIELD LN'}</div>
                        <div>City: ${getXMLValue('UltConsCity') || 'ORANGE PARK'}
                             State: ${getXMLValue('UltConsState') || 'FL'}
                             Zip Code: ${getXMLValue('UltConsZIP') || '32065'}</div>
                    </div>
                    <div class="party-id">
                        <label><input type="checkbox"> IRS</label><br>
                        <label><input type="checkbox" checked> SSN</label><br>
                        <label><input type="checkbox"> CBP Assigned</label><br>
                        <div style="margin-top: 5px;">${getXMLValue('UltConsNum') || '259-71-2539'}</div>
                    </div>
                </div>

                <!-- Party 3 -->
                <div class="party-row">
                    <div class="party-type">
                        <label><input type="checkbox"> Manufacturer</label><br>
                        <label><input type="checkbox"> Consignee</label><br>
                        <label><input type="checkbox"> Buying Party</label><br>
                        <label><input type="checkbox" checked> Selling Party</label>
                    </div>
                    <div class="party-info">
                        <div>Name: ${getXMLValue('UltConsName') || 'CLEVELAND JAREN'}</div>
                        <div>Street Address: ${getXMLValue('UltConsAddrLin1') || '4136 GRAYFIELD LN'}</div>
                        <div>City: ${getXMLValue('UltConsCity') || 'ORANGE PARK'}
                             State: ${getXMLValue('UltConsState') || 'FL'}
                             Zip Code: ${getXMLValue('UltConsZIP') || '32065'}</div>
                    </div>
                    <div class="party-id">
                        <label><input type="checkbox"> IRS</label><br>
                        <label><input type="checkbox" checked> SSN</label><br>
                        <label><input type="checkbox"> CBP Assigned</label><br>
                        <div style="margin-top: 5px;">${getXMLValue('UltConsNum') || '259-71-2539'}</div>
                    </div>
                </div>

                <!-- Certification Section -->
                <div class="field-group" style="margin-top: 5px;">
                    <div class="certification-box" style="flex: 2;">
                        <div class="field-label">22. CERTIFICATION</div>
                        <div style="font-size: 8px; margin-top: 2px; line-height: 1.1;">
                            I hereby make application for entry/immediate delivery. I certify that the above information is accurate,
                            the bond is sufficient, valid, and current, and that all requirements of 19 CFR Part 142 have been met.
                        </div>
                        <div class="signature-row" style="margin-top: 5px;">
                            <div class="signature-field">
                                <div class="field-label" style="font-size: 8px;">SIGNATURE OF APPLICANT:</div>
                                <div class="signature-line" style="margin-top: 10px; font-size: 9px;">${'ALL WAYS INTL SHIPPING'}</div>
                                <div style="font-size: 8px;">${'ATTY-IN-FACT'}</div>
                            </div>
                            <div class="signature-field">
                                <div class="field-label" style="font-size: 8px;">PHONE NUMBER:</div>
                                <div class="signature-line" style="margin-top: 10px; font-size: 9px;">${'(410) 631-1860'}</div>
                            </div>
                            <div class="signature-field">
                                <div class="field-label" style="font-size: 8px;">DATE:</div>
                                <div class="signature-line" style="margin-top: 10px; font-size: 9px;">${formatDate(getXMLValue('EntryDate')) || '9/30/2025'}</div>
                            </div>
                        </div>
                    </div>
                    <div style="display: flex; flex-direction: column; flex: 1; gap: 3px;">
                        <div class="cbp-use-box" style="flex: 1;">
                            <div class="field-label">23. CBP USE ONLY</div>
                            <div style="margin-top: 3px; font-size: 8px;">
                                <label><input type="checkbox"> CBP examination required.</label><br>
                                <label><input type="checkbox"> Other agency action required, namely:</label><br>
                                <div style="margin-left: 15px;">_____________________________</div>
                                <label><input type="checkbox"> Entry rejected, because:</label><br>
                                <div style="margin-left: 15px;">_____________________________</div>
                            </div>
                        </div>
                        <div class="cbp-use-box">
                            <div style="font-size: 9px; font-weight: bold;">DELIVERY AUTHORIZED:</div>
                            <div style="margin-top: 5px; font-size: 9px;">
                                SIGNATURE: _____________________<br>
                                <div style="margin-top: 5px;">DATE: _____________________</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Additional Info -->
                <div style="margin-top: 3px; font-size: 8px;">
                    <div><strong>BROKER OR OTHER GOVT. AGENCY USE</strong></div>
                    <div>TEAM NUMBER: ${getXMLValue('TeamNum') || ''}</div>
                    <div>GROSS WEIGHT: ${getXMLValue('GrossWt') || '1510 KG'} - TOTAL UNITS: ${getXMLValue('Quantity') || '1'}</div>
                    <div>Container(s): ${getXMLValue('ContainerNum') || 'CMAU9165238'}</div>
                </div>

                <!-- Footer -->
                <div class="footer">
                    CBP Form 3461 (7/21) &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Page 1 of 3
                </div>
            </div>

            <!-- Page 2 -->
            <div class="page">
                <!-- OMB Control Info -->
                <div class="omb-info">
                    OMB CONTROL NUMBER: 1651-0024<br>
                    EXPIRATION DATE: 11/30/2025
                </div>

                <!-- LINE INFORMATION Section -->
                <div class="section-header">24. LINE INFORMATION</div>

                <!-- Line 1 -->
                <div class="line-item">
                    <div class="field-group">
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">LINE 1 HTS CODE:</div>
                            <div>1. ${getXMLValue('TarNum') || '9805.00.50'}</div>
                            <div>2. _________________</div>
                        </div>
                        <div class="field" style="flex: 2;">
                            <div class="field-label">HTS / COMMERCIAL / DESCRIPTION:</div>
                            <div>
                                <label><input type="checkbox" checked> HTS</label>
                                <label><input type="checkbox"> Commercial/Invoice</label>
                            </div>
                            <div style="margin-top: 5px;">
                                Description: ${getXMLValue('OI_Desc') || 'EFFECTS US GOV EMP&FAMLY/EVACU'}
                            </div>
                        </div>
                        <div class="field" style="flex: 0.7;">
                            <div class="field-label">LINE ITEM QUANTITY:</div>
                            <div>1. ${getXMLValue('Quantity') || '1'}</div>
                            <div class="field-label" style="margin-top: 5px;">FTZ FILING DATE:</div>
                            <div>2. _________________</div>
                        </div>
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">VALUE:</div>
                            <div>1. ${getXMLValue('TotEntVal') || '22475'}</div>
                            <div>2. _________________</div>
                        </div>
                    </div>

                    <div class="field-group" style="margin-top: 2px;">
                        <div class="field" style="flex: 0.7;">
                            <div class="field-label">COUNTRY OF ORIGIN:</div>
                            <div>${getXMLValue('CntryOrig') || 'US'}</div>
                        </div>
                        <div class="field" style="flex: 1;">
                            <div class="field-label">ZONE STATUS:</div>
                            <label><input type="checkbox"> P</label>
                            <label><input type="checkbox"> N</label>
                        </div>
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">LINE ID NUMBER (if applicable):</div>
                            <div></div>
                        </div>
                    </div>

                    <div class="field-group" style="margin-top: 2px;">
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">LINE PARTY TYPE:</div>
                            <label><input type="checkbox" checked> Manufacturer</label><br>
                            <label><input type="checkbox"> Consignee</label><br>
                            <label><input type="checkbox"> Buying Party</label><br>
                            <label><input type="checkbox"> Selling Party</label>
                        </div>
                        <div class="field" style="flex: 2;">
                            <div class="field-label">LINE NAME (Last, First, Middle Initial) AND ADDRESS:</div>
                            <div>Name: NISSAN MOTORSPORTS INTL CO LTD</div>
                            <div>Street Address: 1 NATSUSHIMA -CHO</div>
                            <div>City: KANAGAWA &nbsp;&nbsp;&nbsp; State: &nbsp;&nbsp;&nbsp; Zip Code: 237-8</div>
                        </div>
                        <div class="field" style="flex: 0.5;">
                            <label><input type="checkbox"> IRS</label><br>
                            <label><input type="checkbox"> SSN</label><br>
                            <label><input type="checkbox"> CBP Assigned</label>
                        </div>
                    </div>
                </div>

                <!-- Line 2 -->
                <div class="line-item">
                    <div class="field-group">
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">LINE 2 HTS CODE:</div>
                            <div>1. _________________</div>
                            <div>2. _________________</div>
                        </div>
                        <div class="field" style="flex: 2;">
                            <div class="field-label">HTS / COMMERCIAL / DESCRIPTION:</div>
                            <div>
                                <label><input type="checkbox"> HTS</label>
                                <label><input type="checkbox"> Commercial/Invoice</label>
                            </div>
                            <div style="margin-top: 5px;">Description: _________________</div>
                        </div>
                        <div class="field" style="flex: 0.7;">
                            <div class="field-label">LINE ITEM QUANTITY:</div>
                            <div>1. _________________</div>
                            <div class="field-label" style="margin-top: 5px;">FTZ FILING DATE:</div>
                            <div>2. _________________</div>
                        </div>
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">VALUE:</div>
                            <div>1. _________________</div>
                            <div>2. _________________</div>
                        </div>
                    </div>

                    <div class="field-group" style="margin-top: 2px;">
                        <div class="field" style="flex: 0.7;">
                            <div class="field-label">COUNTRY OF ORIGIN:</div>
                            <div>_________________</div>
                        </div>
                        <div class="field" style="flex: 1;">
                            <div class="field-label">ZONE STATUS:</div>
                            <label><input type="checkbox"> P</label>
                            <label><input type="checkbox"> N</label>
                        </div>
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">LINE ID NUMBER (if applicable):</div>
                            <div></div>
                        </div>
                    </div>

                    <div class="field-group" style="margin-top: 2px;">
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">LINE PARTY TYPE:</div>
                            <label><input type="checkbox"> Manufacturer</label><br>
                            <label><input type="checkbox"> Consignee</label><br>
                            <label><input type="checkbox"> Buying Party</label><br>
                            <label><input type="checkbox"> Selling Party</label>
                        </div>
                        <div class="field" style="flex: 2;">
                            <div class="field-label">LINE NAME (Last, First, Middle Initial) AND ADDRESS:</div>
                            <div>Name: _________________</div>
                            <div>Street Address: _________________</div>
                            <div>City: __________ &nbsp;&nbsp;&nbsp; State: _____ &nbsp;&nbsp;&nbsp; Zip Code: _________</div>
                        </div>
                        <div class="field" style="flex: 0.5;">
                            <label><input type="checkbox"> IRS</label><br>
                            <label><input type="checkbox"> SSN</label><br>
                            <label><input type="checkbox"> CBP Assigned</label>
                        </div>
                    </div>
                </div>

                <!-- Line 3 -->
                <div class="line-item">
                    <div class="field-group">
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">LINE 3 HTS CODE:</div>
                            <div>1. _________________</div>
                            <div>2. _________________</div>
                        </div>
                        <div class="field" style="flex: 2;">
                            <div class="field-label">HTS / COMMERCIAL / DESCRIPTION:</div>
                            <div>
                                <label><input type="checkbox"> HTS</label>
                                <label><input type="checkbox"> Commercial/Invoice</label>
                            </div>
                            <div style="margin-top: 5px;">Description: _________________</div>
                        </div>
                        <div class="field" style="flex: 0.7;">
                            <div class="field-label">LINE ITEM QUANTITY:</div>
                            <div>1. _________________</div>
                            <div class="field-label" style="margin-top: 5px;">FTZ FILING DATE:</div>
                            <div>2. _________________</div>
                        </div>
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">VALUE:</div>
                            <div>1. _________________</div>
                            <div>2. _________________</div>
                        </div>
                    </div>

                    <div class="field-group" style="margin-top: 2px;">
                        <div class="field" style="flex: 0.7;">
                            <div class="field-label">COUNTRY OF ORIGIN:</div>
                            <div>_________________</div>
                        </div>
                        <div class="field" style="flex: 1;">
                            <div class="field-label">ZONE STATUS:</div>
                            <label><input type="checkbox"> P</label>
                            <label><input type="checkbox"> N</label>
                        </div>
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">LINE ID NUMBER (if applicable):</div>
                            <div></div>
                        </div>
                    </div>

                    <div class="field-group" style="margin-top: 2px;">
                        <div class="field" style="flex: 0.5;">
                            <div class="field-label">LINE PARTY TYPE:</div>
                            <label><input type="checkbox"> Manufacturer</label><br>
                            <label><input type="checkbox"> Consignee</label><br>
                            <label><input type="checkbox"> Buying Party</label><br>
                            <label><input type="checkbox"> Selling Party</label>
                        </div>
                        <div class="field" style="flex: 2;">
                            <div class="field-label">LINE NAME (Last, First, Middle Initial) AND ADDRESS:</div>
                            <div>Name: _________________</div>
                            <div>Street Address: _________________</div>
                            <div>City: __________ &nbsp;&nbsp;&nbsp; State: _____ &nbsp;&nbsp;&nbsp; Zip Code: _________</div>
                        </div>
                        <div class="field" style="flex: 0.5;">
                            <label><input type="checkbox"> IRS</label><br>
                            <label><input type="checkbox"> SSN</label><br>
                            <label><input type="checkbox"> CBP Assigned</label>
                        </div>
                    </div>
                </div>


                <!-- BILL OF LADING INFORMATION Section -->
                <div class="section-header">BILL OF LADING INFORMATION (Use additional block below for a second Bill of Lading)</div>

                <div class="field-group">
                    <div class="field" style="flex: 0.3;">
                        <div class="field-label">25.</div>
                        <label><input type="checkbox"> Non-AMS</label>
                    </div>
                    <div class="field" style="flex: 0.3;">
                        <div class="field-label">26.</div>
                        <label><input type="checkbox"> Split Bill</label>
                    </div>
                    <div class="field">
                        <div class="field-label">27. BOL TYPE:</div>
                        <label><input type="checkbox"> In-Bond</label>
                        <label><input type="checkbox"> Master</label>
                        <label><input type="checkbox"> House</label>
                        <label><input type="checkbox" checked> Regular/Simple</label>
                    </div>
                    <div class="field">
                        <div class="field-label">28. SCAC/CARRIER ID:</div>
                        <div class="field-value">${getXMLValue('SCAC') || 'APLU'}</div>
                    </div>
                </div>

                <div class="field-group">
                    <div class="field">
                        <div class="field-label">29. IN-BOND NUMBER:</div>
                        <div class="field-value"></div>
                    </div>
                    <div class="field" style="flex: 1.5;">
                        <div class="field-label">30. BOL NUMBER:</div>
                        <div class="field-value">${getXMLValue('MastBillNum') || 'USG0311195'}</div>
                    </div>
                    <div class="field">
                        <div class="field-label">31. QUANTITY:</div>
                        <div class="field-value">${getXMLValue('Quantity') || '1'}</div>
                    </div>
                    <div class="field">
                        <div class="field-label">32. UNIT OF MEASURE:</div>
                        <div class="field-value">PCS</div>
                    </div>
                </div>

                <!-- Second Bill of Lading (if needed) -->
                <div class="section-header" style="margin-top: 10px;">SECOND BILL OF LADING</div>

                <div class="field-group">
                    <div class="field">
                        <div class="field-label">BOL TYPE:</div>
                        <label><input type="checkbox"> In-Bond</label>
                        <label><input type="checkbox"> Master</label>
                        <label><input type="checkbox"> House</label>
                        <label><input type="checkbox"> Regular/Simple</label>
                    </div>
                    <div class="field">
                        <div class="field-label">SCAC/CARRIER ID:</div>
                        <div class="field-value"></div>
                    </div>
                    <div class="field">
                        <div class="field-label">IN-BOND NUMBER:</div>
                        <div class="field-value"></div>
                    </div>
                </div>

                <div class="field-group">
                    <div class="field">
                        <div class="field-label">BOL NUMBER:</div>
                        <div class="field-value"></div>
                    </div>
                    <div class="field">
                        <div class="field-label">QUANTITY:</div>
                        <div class="field-value"></div>
                    </div>
                    <div class="field">
                        <div class="field-label">UNIT OF MEASURE:</div>
                        <div class="field-value"></div>
                    </div>
                </div>

                <div class="field-group">
                    <div class="field">
                        <div class="field-label">33. VOYAGE/FLT/TRIP:</div>
                        <div class="field-value">${getXMLValue('VoyageNum') || '0DQG'}</div>
                    </div>
                    <div class="field" style="flex: 1.5;">
                        <div class="field-label">34. CONVEYANCE:</div>
                        <div class="field-value">${getXMLValue('VesselName') || 'APL ISLANDER'}</div>
                    </div>
                    <div class="field">
                        <div class="field-label">35. ARRIVAL DATE:</div>
                        <div class="field-value">${formatDate(getXMLValue('ArrivalDate')) || '08/27/2025'}</div>
                    </div>
                </div>

                <!-- Footer -->
                <div class="footer">
                    CBP Form 3461 (7/21) &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Page 2 of 3
                </div>
            </div>

            <!-- Page 3 - Privacy Act Statements -->
            <div class="page">
                <div style="border: 1px solid #000; padding: 20px; margin-bottom: 20px;">
                    <h3 style="text-align: center; margin-bottom: 15px;">DHS PRIVACY ACT STATEMENT</h3>

                    <div style="font-size: 9px; line-height: 1.4;">
                        <p style="text-align: center; margin-bottom: 10px;">
                            <strong>OMB 1651-0024 CBP Forms CBP 3461 and 3461 ALT, Privacy Act Statement</strong><br>
                            This Privacy Act Statement serves to inform you of why DHS is requesting the information on this form.
                        </p>

                        <p style="margin-bottom: 10px;">
                            <strong>AUTHORITY:</strong><br>
                            CBP Forms 3461 and 3461 ALT are provided for by 19 CFR 142.3, 142.16, 141.22, and 141.24.
                        </p>

                        <p style="margin-bottom: 10px;">
                            <strong>PURPOSE:</strong><br>
                            CBP is requesting this information for imports into the United States, which are subject to examination before entering the commerce of the United
                            States. The information collected on CBP Forms 3461 and 3461 ALT allow CBP Officers to verify that the information regarding the consignee and
                            shipment is correct and that a bond is on file with CBP. CBP also uses these forms to close out the manifest and to establish the obligation to pay
                            estimated duties in the time period prescribed by law or regulation.
                        </p>

                        <p style="margin-bottom: 10px;">
                            <strong>ROUTINE USES:</strong><br>
                            The information requested on this form may be shared externally as a "routine use" with appropriate federal, state, local, tribal, or foreign governmental
                            agencies, or multilateral governmental organizations, to assist DHS in investigating or prosecuting the violations of, or for enforcing or implementing, a
                            statute, rule, regulation, order, license, or treaty or when DHS determines that the information would assist in the enforcement of civil or criminal laws. A
                            complete list of the routine uses can be found in the system of records notice associated with this form, "DHS/CBP-001 Import Information System." The
                            Department's full list of system of records notices can be found on the Department's website at http://www.dhs.gov/system-records-notices-sorns.
                        </p>

                        <p>
                            <strong>CONSEQUENCES OF FAILURE TO PROVIDE INFORMATION:</strong><br>
                            Providing this information will enable importers and brokers to obtain the release of the merchandise from CBP custody. Failure to provide the
                            information may prevent the release of the merchandise.
                        </p>
                    </div>
                </div>

                <div style="border: 1px solid #000; padding: 20px;">
                    <h3 style="text-align: center; margin-bottom: 15px;">PAPERWORK REDUCTION ACT STATEMENT</h3>

                    <div style="font-size: 9px; line-height: 1.4;">
                        <p>
                            An agency may not conduct or sponsor an information collection and a person is not required to respond to this information unless it displays a current
                            valid OMB control number and an expiration date. The control number for this collection is 1651-0024. The estimated average time to complete this
                            application is 15 minutes. If you have any comments regarding the burden estimate you can write to U.S. Customs and Border Protection, Office of
                            Regulations and Rulings, 90 K Street, NE, Washington DC 20229.
                        </p>
                    </div>
                </div>

                <!-- Footer -->
                <div class="footer">
                    CBP Form 3461 (7/21) &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Page 3 of 3
                </div>
            </div>
        </body>
        </html>
    `);

    formWindow.document.close();
}

// Export for use in renderer.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { generateForm3461Official };
}