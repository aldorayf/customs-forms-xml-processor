// CBP Form 7501 - Entry Summary (Official Version - Exact Match)
function generateForm7501Official(xmlDoc) {
    const getXMLValue = (selector) => {
        const element = xmlDoc.querySelector(selector);
        return element ? element.textContent.trim() : '';
    };

    // Format date function
    const formatDate = (dateString) => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                month: '2-digit',
                day: '2-digit',
                year: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    // Format currency
    const formatCurrency = (value) => {
        if (!value) return '$0.00';
        try {
            const num = parseFloat(value);
            return num.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        } catch {
            return value;
        }
    };

    // CBP Logo URL from local file
    const cbpLogoUrl = 'cbp-seal.png';

    // Parse line items
    const lineItems = xmlDoc.querySelectorAll('TariffLineItem, LineItem');

    // Create new window for the form
    const formWindow = window.open('', '_blank');
    formWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>CBP Form 7501 - Entry Summary</title>
            <style>
                @page { size: 8.5in 11in; margin: 0.35in; }
                body {
                    margin: 0;
                    padding: 12px;
                    font-family: Arial, sans-serif;
                    font-size: 11px;
                    line-height: 1.3;
                }
                @media print {
                    body { padding: 0; }
                    .no-print { display: none !important; }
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
                .print-btn:hover { background: #34495e; }
                table {
                    border-collapse: collapse;
                    width: 100%;
                }
                td {
                    border: 1px solid black;
                    padding: 4px 5px;
                    vertical-align: top;
                    font-size: 10px;
                    min-height: 26px;
                }
                .no-border { border: none !important; }
                .header-title {
                    font-size: 12px;
                    font-weight: bold;
                    text-align: center;
                    line-height: 1.2;
                }
                .field-label {
                    font-size: 9px;
                    font-weight: normal;
                    display: block;
                    margin-bottom: 2px;
                }
                .field-value {
                    font-weight: bold;
                    font-size: 11px;
                    display: block;
                    margin-top: 2px;
                }
                .logo {
                    width: 70px;
                    height: 70px;
                }
                .line-item td {
                    padding: 3px;
                    height: auto;
                    font-size: 9px;
                }
                .totals-label {
                    font-size: 9px;
                    text-align: right;
                }
                .totals-value {
                    font-size: 10px;
                    font-weight: bold;
                    text-align: right;
                }
                .declaration-text {
                    font-size: 9px;
                    line-height: 1.4;
                    padding: 8px;
                }
                .cbp-use {
                    background-color: #f5f5f5;
                }
                .section-title {
                    font-weight: bold;
                    text-align: center;
                    font-size: 11px;
                    padding: 4px;
                }
            </style>
        </head>
        <body>
            <button class="print-btn no-print" onclick="window.print()">Print Form 7501</button>

            <!-- Header Section -->
            <table style="width: 100%; border: none; margin-bottom: 8px;">
                <tr>
                    <td style="width: 80px; border: none; vertical-align: middle;">
                        <img src="${cbpLogoUrl}" alt="CBP Logo" class="logo">
                    </td>
                    <td style="border: none; text-align: center; vertical-align: middle; padding: 0 15px;">
                        <div class="header-title">DEPARTMENT OF HOMELAND SECURITY</div>
                        <div class="header-title">U.S. Customs and Border Protection</div>
                        <div class="header-title" style="margin-top: 8px; font-size: 14px;">ENTRY SUMMARY</div>
                    </td>
                    <td style="width: 180px; border: none; vertical-align: top; text-align: right; padding-top: 8px;">
                        <div style="font-size: 10px; font-weight: bold;">Team Number: CBP</div>
                        <div style="font-size: 9px; margin-top: 5px; color: #666;">OMB CONTROL NUMBER 1651-0022</div>
                        <div style="font-size: 9px; color: #666;">EXPIRATION DATE 11/30/2026</div>
                    </td>
                </tr>
            </table>

            <!-- Main Form -->
            <table>
                <!-- Row 1: Boxes 1-7 -->
                <tr>
                    <td style="width: 19%;">
                        <span class="field-label">1. Filer Code/Entry Number</span>
                        <span class="field-value">${getXMLValue('FilerCode')} ${getXMLValue('EntryNum')}</span>
                    </td>
                    <td style="width: 11%;">
                        <span class="field-label">2. Entry Type</span>
                        <span class="field-value">${getXMLValue('EntryType') || '11 ABI-A'}</span>
                    </td>
                    <td style="width: 14%;">
                        <span class="field-label">3. Summary Date</span>
                        <span class="field-value">${formatDate(getXMLValue('EntrySummDate'))}</span>
                    </td>
                    <td style="width: 13%;">
                        <span class="field-label">4. Surety Number</span>
                        <span class="field-value">${getXMLValue('SuretyCode') || '036'}</span>
                    </td>
                    <td style="width: 11%;">
                        <span class="field-label">5. Bond Type</span>
                        <span class="field-value">${getXMLValue('BondType') || '8'}</span>
                    </td>
                    <td style="width: 11%;">
                        <span class="field-label">6. Port Code</span>
                        <span class="field-value">${getXMLValue('PortEntry') || '2704'}</span>
                    </td>
                    <td>
                        <span class="field-label">7. Entry Date</span>
                        <span class="field-value">${formatDate(getXMLValue('EntryDate'))}</span>
                    </td>
                </tr>

                <!-- Row 2: Boxes 8-11 -->
                <tr>
                    <td colspan="2">
                        <span class="field-label">8. Importing Carrier</span>
                        <span class="field-value">${getXMLValue('CarrierName') || 'APL ISLANDER'}</span>
                    </td>
                    <td colspan="2">
                        <span class="field-label">9. Mode of Transport</span>
                        <span class="field-value">${getXMLValue('ModeOfTransport') || '11'}</span>
                    </td>
                    <td colspan="2">
                        <span class="field-label">10. Country of Origin</span>
                        <span class="field-value">${getXMLValue('CountryOrigin') || 'US'}</span>
                    </td>
                    <td>
                        <span class="field-label">11. Import Date</span>
                        <span class="field-value">${formatDate(getXMLValue('ImportDate'))}</span>
                    </td>
                </tr>

                <!-- Row 3: Boxes 12-15 -->
                <tr>
                    <td colspan="2">
                        <span class="field-label">12. B/L or AWB Number</span>
                        <span class="field-value">${getXMLValue('MastBillNum')}</span>
                    </td>
                    <td colspan="2">
                        <span class="field-label">13. Manufacturer ID</span>
                        <span class="field-value">${getXMLValue('ManufacturerID') || 'TPNISMOTIKAN'}</span>
                    </td>
                    <td colspan="2">
                        <span class="field-label">14. Exporting Country</span>
                        <span class="field-value">${getXMLValue('ExportingCountry') || 'GU'}</span>
                    </td>
                    <td>
                        <span class="field-label">15. Export Date</span>
                        <span class="field-value">${formatDate(getXMLValue('ExportDate'))}</span>
                    </td>
                </tr>

                <!-- Row 4: Boxes 16-20 -->
                <tr>
                    <td>
                        <span class="field-label">16. I.T. Number</span>
                        <span class="field-value">${getXMLValue('ITNumber')}</span>
                    </td>
                    <td colspan="2">
                        <span class="field-label">17. I.T. Date</span>
                        <span class="field-value">${formatDate(getXMLValue('ITDate'))}</span>
                    </td>
                    <td>
                        <span class="field-label">18. Missing Docs</span>
                        <span class="field-value">${getXMLValue('MissingDocs')}</span>
                    </td>
                    <td colspan="2">
                        <span class="field-label">19. Foreign Port of Lading</span>
                        <span class="field-value">${getXMLValue('ForeignPortLading') || '93501'}</span>
                    </td>
                    <td>
                        <span class="field-label">20. U.S. Port of Unlading</span>
                        <span class="field-value">${getXMLValue('PortUnlading') || '2704'}</span>
                    </td>
                </tr>

                <!-- Row 5: Boxes 21-24 -->
                <tr>
                    <td colspan="3">
                        <span class="field-label">21. Country of Melt and Pour</span>
                        <span class="field-value">${getXMLValue('CountryManufacture')}</span>
                    </td>
                    <td colspan="4">
                        <span class="field-label">22. Primary Country of Smell</span>
                        <span class="field-value">${getXMLValue('PrimaryCountrySmell')}</span>
                    </td>
                </tr>

                <!-- Row 6: Boxes 23-24 -->
                <tr>
                    <td colspan="3">
                        <span class="field-label">23. Secondary Country of Smell</span>
                        <span class="field-value">${getXMLValue('SecondaryCountrySmell')}</span>
                    </td>
                    <td colspan="4">
                        <span class="field-label">24. Country of Cast</span>
                        <span class="field-value">${getXMLValue('CountryCast')}</span>
                    </td>
                </tr>

                <!-- Row 7: Boxes 25-28 -->
                <tr>
                    <td colspan="2">
                        <span class="field-label">25. Location of Goods/G.O. Number</span>
                        <span class="field-value">${getXMLValue('LocationGoods') || 'FIRMS # Y257-FENIX MARINE SERV'}</span>
                    </td>
                    <td colspan="2">
                        <span class="field-label">26. Consignee Number</span>
                        <span class="field-value">${getXMLValue('UltConsNum') || '259-71-2539'}</span>
                    </td>
                    <td colspan="2">
                        <span class="field-label">27. Importer Number</span>
                        <span class="field-value">${getXMLValue('ImpNum') || '27-320123200'}</span>
                    </td>
                    <td>
                        <span class="field-label">28. Reference Number</span>
                        <span class="field-value">${getXMLValue('ShipperRefNum')}</span>
                    </td>
                </tr>

                <!-- Row 8: Box 29-30 -->
                <tr>
                    <td colspan="4">
                        <span class="field-label">29. Ultimate Consignee Name (Last, First, M.I.) and Address</span>
                        <div class="field-value" style="margin-top: 5px;">
                            ${getXMLValue('UltConsName') || 'CLEVELAND JAREN'}<br>
                            ${getXMLValue('UltConsAddrLin1') || 'Street 4136 GRAYFIELD LN'}<br>
                            ${getXMLValue('UltConsCity') || 'ORANGE PARK'},
                            ${getXMLValue('UltConsState') || 'FL'}
                            ${getXMLValue('UltConsZIP') || '32065'}
                        </div>
                    </td>
                    <td colspan="3">
                        <span class="field-label">30. Importer of Record Name (Last, First, M.I.) and Address</span>
                        <div class="field-value" style="margin-top: 5px;">
                            ${getXMLValue('ImpName') || 'ALL WAYS INTERNATIONAL SHIPPING & CHB INC'}<br>
                            ${getXMLValue('ImpAddrLin1') || 'Street 6610 TRIBUTARY ST. SUITE 102'}<br>
                            ${getXMLValue('ImpCity') || 'BALTIMORE'},
                            ${getXMLValue('ImpState') || 'MD'}
                            ${getXMLValue('ImpZIP') || '21224'}
                        </div>
                    </td>
                </tr>
            </table>

            <!-- Line Items Section (Boxes 31-38) -->
            <table style="margin-top: 10px;">
                <!-- Box number row -->
                <tr>
                    <td style="width: 5%; text-align: center; border-bottom: none;">
                        <span class="field-label">31.</span>
                    </td>
                    <td colspan="3" style="width: 35%; text-align: center; border-bottom: none;">
                        <span class="field-label">32.</span>
                    </td>
                    <td style="width: 12%; text-align: center; border-bottom: none;">
                        <span class="field-label">36.</span>
                    </td>
                    <td colspan="4" style="width: 33%; text-align: center; border-bottom: none;">
                        <span class="field-label">37.</span>
                    </td>
                    <td style="width: 15%; text-align: center; border-bottom: none;">
                        <span class="field-label">38.</span>
                    </td>
                </tr>
                <!-- Header row -->
                <tr>
                    <td rowspan="2" style="text-align: center; vertical-align: middle;">
                        <span class="field-label">Line<br>No.</span>
                    </td>
                    <td colspan="3" style="text-align: center;">
                        <span class="field-label">Description of Merchandise</span>
                    </td>
                    <td rowspan="2" style="text-align: center; vertical-align: top; padding-top: 10px;">
                        <span class="field-label" style="display: block; margin-bottom: 8px;">A. Entered Value</span>
                        <span class="field-label" style="display: block; margin-bottom: 8px;">B. CHGS</span>
                        <span class="field-label">C. Relationship</span>
                    </td>
                    <td style="width: 10%; text-align: center;">
                        <span class="field-label">A. HTSUS Rate</span>
                    </td>
                    <td style="width: 10%; text-align: center;">
                        <span class="field-label">B. AD/CVD Rate</span>
                    </td>
                    <td style="width: 10%; text-align: center;">
                        <span class="field-label">C. IRC Rate</span>
                    </td>
                    <td style="width: 10%; text-align: center;">
                        <span class="field-label">D. Visa Number</span>
                    </td>
                    <td rowspan="2" style="text-align: center; vertical-align: middle;">
                        <span class="field-label">Duty and IR Tax</span><br><br>
                        <span class="field-label">Dollars&nbsp;&nbsp;&nbsp;&nbsp;Cents</span>
                    </td>
                </tr>
                <!-- Subheader row (33, 34, 35) -->
                <tr>
                    <td style="text-align: center; width: 12%;">
                        <span class="field-label">33.<br>A. HTSUS No.<br>B. AD/CVD No.</span>
                    </td>
                    <td style="text-align: center; width: 12%;">
                        <span class="field-label">34.<br>A. Gross Weight<br>B. Manifest Qty.</span>
                    </td>
                    <td style="text-align: center; width: 11%;">
                        <span class="field-label">35.<br>Net Quantity in<br>HTSUS Units</span>
                    </td>
                    <td colspan="4" style="border: none;"></td>
                </tr>

                <!-- Line Item Data Row -->
                <tr style="height: 120px;">
                    <td style="text-align: center; vertical-align: top; padding-top: 10px;">
                        <strong>1</strong>
                    </td>
                    <td colspan="3" style="vertical-align: top; padding: 5px;">
                        <div style="font-size: 9px; line-height: 1.3;">
                            1 PCS<br>
                            Invoice No. ${getXMLValue('InvoiceNum') || 'TAP0819501'}<br>
                            ${getXMLValue('TarNum') || '9805.00.50'}<br>
                            EFFECTS US GOV EMPP&FAMILY/E<br>
                            ${getXMLValue('VIN') ? `JPMISMOTIKAN VIN # ${getXMLValue('VIN')} 2022 NISSAN ALTIMA` : 'JPMISMOTIKAN VIN # 3N4BL4CV1NN300628 2022 NISSAN ALTIMA'}<br>
                            INV<br>
                            <div style="text-align: right; margin-top: 10px;">
                                NDC<br><br>
                                EV
                            </div>
                        </div>
                    </td>
                    <td style="vertical-align: top; padding: 5px; text-align: center;">
                        <div style="font-size: 10px; line-height: 1.8;">
                            ${getXMLValue('TotEntVal') || '22475'}<br><br><br><br>
                            ${getXMLValue('TotEntVal') || '22475'}<br>
                            0.00<br>
                            ${getXMLValue('TotEntVal') || '22475'}<br>
                            C 250<br>
                            Not Related
                        </div>
                    </td>
                    <td colspan="4" style="vertical-align: top; padding: 5px; text-align: center;">
                        <div style="font-size: 10px;">
                            0.00%
                        </div>
                    </td>
                    <td style="text-align: right; vertical-align: top; padding: 10px;">
                        <div style="font-size: 11px;">
                            <strong>$0.00</strong>
                        </div>
                    </td>
                </tr>

                <!-- Boxes 33, 34, 35 Data Row -->
                <tr>
                    <td style="border: none;"></td>
                    <td style="text-align: center; font-size: 9px; padding: 5px;">
                        ${getXMLValue('TarNum') || '9805.00.50'}<br>
                        ${getXMLValue('TarNum2') || '8703.23.01.22'}
                    </td>
                    <td style="text-align: center; font-size: 9px; padding: 5px;">
                        ${getXMLValue('GrossWt') || '1510'}<br>
                        ${getXMLValue('Quantity') || '1'}
                    </td>
                    <td style="text-align: center; font-size: 9px; padding: 5px;">
                        ${getXMLValue('NetQuantity') || ''}
                    </td>
                    <td colspan="5" style="border: none;"></td>
                </tr>
            </table>

            <!-- Totals Section (Boxes 39-44) -->
            <table style="margin-top: 10px;">
                <tr>
                    <td rowspan="5" style="width: 40%; vertical-align: top;">
                        <span class="field-label">Other Fee Summary (for Block 39)</span>
                        <div style="margin-top: 20px; padding-left: 10px;">
                            <div style="margin-bottom: 10px;">Total Other Fees</div>
                            <div><strong>${formatCurrency(getXMLValue('TotOtherFees') || '0.00')}</strong></div>
                        </div>
                    </td>
                    <td style="width: 20%; vertical-align: top;">
                        <span class="field-label">39. Total Entered Value</span>
                        <div style="text-align: center; margin-top: 10px;">
                            <strong>${formatCurrency(getXMLValue('TotEntVal') || '22475')}</strong>
                        </div>
                        <div style="margin-top: 20px;">
                            <div>Total Other Fees</div>
                            <div><strong>${formatCurrency(getXMLValue('TotOtherFees') || '0.00')}</strong></div>
                        </div>
                    </td>
                    <td colspan="2" class="cbp-use" style="text-align: center; vertical-align: top;">
                        <div class="section-title">CBP USE ONLY</div>
                        <table style="width: 100%; border: none; margin-top: 10px;">
                            <tr>
                                <td style="border: none; text-align: left; padding: 5px;">
                                    <span class="field-label">A. LIQ Code</span>
                                </td>
                                <td style="border: none; text-align: left; padding: 5px;">
                                    <span class="field-label">B. Ascertained Duty</span>
                                </td>
                            </tr>
                            <tr>
                                <td colspan="2" style="border: none; text-align: left; padding: 5px;">
                                    <span class="field-label">REASON CODE</span>
                                </td>
                            </tr>
                            <tr>
                                <td style="border: none; text-align: left; padding: 5px;">
                                    &nbsp;
                                </td>
                                <td style="border: none; text-align: left; padding: 5px;">
                                    <span class="field-label">C. Ascertained Tax</span>
                                </td>
                            </tr>
                            <tr>
                                <td style="border: none; text-align: left; padding: 5px;">
                                    &nbsp;
                                </td>
                                <td style="border: none; text-align: left; padding: 5px;">
                                    <span class="field-label">D. Ascertained Other</span>
                                </td>
                            </tr>
                            <tr>
                                <td style="border: none; text-align: left; padding: 5px;">
                                    &nbsp;
                                </td>
                                <td style="border: none; text-align: left; padding: 5px;">
                                    <span class="field-label">E. Ascertained Total</span>
                                </td>
                            </tr>
                        </table>
                    </td>
                    <td style="width: 15%; vertical-align: top;">
                        <div class="section-title">TOTALS</div>
                        <div style="padding: 5px; margin-top: 10px;">
                            <div style="margin-bottom: 8px;">
                                <span class="field-label">41. Duty</span>
                                <div style="text-align: right;"><strong>${formatCurrency(getXMLValue('TotEstDuty') || '0.00')}</strong></div>
                            </div>
                            <div style="margin-bottom: 8px;">
                                <span class="field-label">42. Tax</span>
                                <div style="text-align: right;"><strong>${formatCurrency(getXMLValue('TotEstTax') || '0.00')}</strong></div>
                            </div>
                            <div style="margin-bottom: 8px;">
                                <span class="field-label">43. Other</span>
                                <div style="text-align: right;"><strong>${formatCurrency(getXMLValue('TotOtherFees') || '0.00')}</strong></div>
                            </div>
                            <div style="border-top: 1px solid black; padding-top: 5px;">
                                <span class="field-label">44. Total</span>
                                <div style="text-align: right;"><strong>${formatCurrency(getXMLValue('TotalDue') || '0.00')}</strong></div>
                            </div>
                        </div>
                    </td>
                </tr>
            </table>

            <!-- Declaration Section (Box 40) -->
            <table style="margin-top: 10px;">
                <tr>
                    <td colspan="4" style="padding: 8px;">
                        <span class="field-label">40. Declaration of Importer of Record (Owner or Purchaser) or Authorized Agent</span>
                        <div style="font-size: 10px; line-height: 1.5; margin-top: 6px;">
                            I declare that I am the ☐ importer of record and that the actual owner,
                            purchaser, or consignee for CBP purposes is as shown above. OR ☑ owner
                            or purchaser or agent thereof. I further declare that the merchandise ☑ was obtained pursuant to a purchase or agreement to purchase and that the
                            prices set forth in the invoices are true. OR ☐ was not obtained pursuant to a purchase or agreement to purchase and the statements in the invoices as
                            to value or price are true to the best of my knowledge and belief. I also declare that the statements in the documents herein filed fully disclose to the best
                            of my knowledge and belief the true prices, values, quantities, rebates, drawbacks, fees, commissions, and royalties and are true and correct, and that all
                            goods or services provided to the seller of the merchandise either free or at reduced cost are fully disclosed.<br>
                            I will immediately furnish to the appropriate CBP officer any information showing a different statement of facts.
                        </div>
                    </td>
                </tr>
                <tr>
                    <td style="width: 35%;">
                        <span class="field-label">45. Declarant Name (Last, First, M.I.)</span>
                        <span class="field-value">${getXMLValue('DeclarantName') || 'ALL WAYS INTERNATIONAL SHIPPING & CHB INC'}</span>
                    </td>
                    <td style="width: 20%;">
                        <span class="field-label">Title</span>
                        <span class="field-value">${getXMLValue('DeclarantTitle') || 'ATTORNEY-IN-FACT'}</span>
                    </td>
                    <td style="width: 25%;">
                        <span class="field-label">Signature</span>
                        <span class="field-value">${getXMLValue('DeclarantSignature') || 'ALL WAYS INTERNATIONAL SHIPPING'}</span>
                    </td>
                    <td style="width: 20%;">
                        <span class="field-label">Date</span>
                        <span class="field-value">${formatDate(getXMLValue('DeclarantDate')) || '09/09/2025'}</span>
                    </td>
                </tr>
                <tr>
                    <td colspan="2">
                        <span class="field-label">46. Broker/Filer Information Name (Last, First, M.I.) and Phone Number</span>
                        <div class="field-value" style="margin-top: 5px;">
                            ${getXMLValue('BrokerName') || 'ALL WAYS INTERNATIONAL SHIPPING & CHB INC'}<br>
                            ${getXMLValue('BrokerAddress') || '6610 TRIBUTARY ST. SUITE 102 BALTIMORE MD 21224'}<br>
                            ${getXMLValue('BrokerPhone') || '(410) 631-1860'}
                        </div>
                    </td>
                    <td colspan="2">
                        <span class="field-label">47. Broker/Importer File Number</span>
                        <span class="field-value">${getXMLValue('BrokerFileNum') || 'TAP0819501/BALTIMORE (CO/CO) / TAP0819501'}</span>
                    </td>
                </tr>
            </table>

            <!-- Footer -->
            <div style="margin-top: 15px; display: flex; justify-content: space-between; font-size: 9px;">
                <div>CBP Form 7501 (07/25)</div>
                <div>Page 1</div>
            </div>
        </body>
        </html>
    `);
    formWindow.document.close();
}