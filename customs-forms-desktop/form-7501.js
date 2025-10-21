// CBP Form 7501 - Entry Summary
function generateForm7501(xmlDoc) {
    const getXMLValue = (selector) => {
        const element = xmlDoc.querySelector(selector);
        return element ? element.textContent.trim() : '';
    };

    // Parse vehicle description
    const vehicleDesc = getXMLValue('OI_Desc');
    let year = '', make = '', model = '';
    if (vehicleDesc) {
        const parts = vehicleDesc.split(' ').filter(p => p);
        if (parts.length >= 3) {
            year = parts[0];
            make = parts[1];
            model = parts.slice(2).join(' ');
        }
    }

    // Get Bill numbers
    const masterBill = getXMLValue('MastBillNum');
    const houseBill = getXMLValue('HsBillNum');
    const subHouseBill = getXMLValue('SubHsBillNum');
    const billQty = getXMLValue('Quantity');

    // Create new window for the form
    const formWindow = window.open('', '_blank');
    formWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>CBP Form 7501 - Entry Summary</title>
            <style>
                @page { size: 8.5in 11in; margin: 0.3in; }
                body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
                @media print {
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
            </style>
        </head>
        <body>
            <button class="print-btn no-print" onclick="window.print()">Print Form</button>
            <div style="font-family: Arial, sans-serif; font-size: 10px; padding: 15px; max-width: 8.5in; margin: 0 auto;">
                <!-- Header with DHS Logo -->
                <div style="position: relative; margin-bottom: 5px;">
                    <div style="position: absolute; left: 0; top: 0;">
                        <!-- DHS Logo SVG -->
                        <svg width="50" height="50" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="25" cy="25" r="24" fill="none" stroke="#000" stroke-width="2"/>
                            <text x="25" y="30" text-anchor="middle" font-size="8" fill="#000">DHS</text>
                        </svg>
                    </div>
                    <div style="text-align: center; padding-top: 5px;">
                        <div style="font-weight: bold; font-size: 11px;">DEPARTMENT OF HOMELAND SECURITY</div>
                        <div style="font-weight: bold; font-size: 10px;">U.S. Customs and Border Protection</div>
                        <div style="font-weight: bold; font-size: 12px; margin-top: 2px;">ENTRY SUMMARY</div>
                    </div>
                    <div style="position: absolute; right: 0; top: 0; text-align: right; font-size: 8px;">
                        <div>OMB APPROVAL NO. 1651-0022</div>
                        <div>EXPIRATION DATE 03/31/2025</div>
                        <div style="margin-top: 10px;">Team: CBA</div>
                        <div>PAPERLESS</div>
                    </div>
                </div>

                <!-- Top Row -->
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="border: 1px solid black; padding: 3px; width: 20%;">
                            <div style="font-size: 8px;">1. Filer Code/Entry Number</div>
                            <div style="font-weight: bold;">${getXMLValue('FilerCode')}-${getXMLValue('EntryNum')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 10%;">
                            <div style="font-size: 8px;">2. Entry Type</div>
                            <div style="font-weight: bold;">${getXMLValue('EntryType')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 15%;">
                            <div style="font-size: 8px;">3. Summary Date</div>
                            <div style="font-weight: bold;">${formatDate(getXMLValue('EntrySummDate'))}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 10%;">
                            <div style="font-size: 8px;">4. Surety Number</div>
                            <div style="font-weight: bold;">${getXMLValue('SuretyCode')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 10%;">
                            <div style="font-size: 8px;">5. Bond Type</div>
                            <div style="font-weight: bold;">${getXMLValue('BondTypeCode')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 10%;">
                            <div style="font-size: 8px;">6. Port Code</div>
                            <div style="font-weight: bold;">${getXMLValue('PortEntry')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 15%;">
                            <div style="font-size: 8px;">7. Entry Date</div>
                            <div style="font-weight: bold;">${formatDate(getXMLValue('EntryDate'))}</div>
                        </td>
                    </tr>
                </table>

                <!-- Second Row -->
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="border: 1px solid black; padding: 3px; width: 30%;">
                            <div style="font-size: 8px;">8. Importing Carrier</div>
                            <div>${getXMLValue('CarrierCode')} ${getXMLValue('VesselName')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 15%;">
                            <div style="font-size: 8px;">9. Mode of Transport</div>
                            <div style="font-weight: bold;">${getXMLValue('ModeTrans')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 15%;">
                            <div style="font-size: 8px;">10. Country of Origin</div>
                            <div style="font-weight: bold;">${getXMLValue('CntryOrig')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 20%;">
                            <div style="font-size: 8px;">11. Import Date</div>
                            <div style="font-weight: bold;">${formatDate(getXMLValue('ImpDate'))}</div>
                        </td>
                    </tr>
                </table>

                <!-- Third Row -->
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="border: 1px solid black; padding: 3px; width: 25%;">
                            <div style="font-size: 8px;">12. B/L or AWB Number</div>
                            <div>${getXMLValue('CarrierCode')} ${getXMLValue('MastBillNum')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 20%;">
                            <div style="font-size: 8px;">13. Manufacturer ID</div>
                            <div>${getXMLValue('MfgID')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 15%;">
                            <div style="font-size: 8px;">14. Exporting Country</div>
                            <div>${getXMLValue('ExpCntry') || getXMLValue('CntryOrig')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 20%;">
                            <div style="font-size: 8px;">15. Export Date</div>
                            <div>${formatDate(getXMLValue('ExpDate'))}</div>
                        </td>
                    </tr>
                </table>

                <!-- Fourth Row -->
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="border: 1px solid black; padding: 3px; width: 15%;">
                            <div style="font-size: 8px;">16. I.T. Number</div>
                            <div></div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 15%;">
                            <div style="font-size: 8px;">17. I.T. Date</div>
                            <div></div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 10%;">
                            <div style="font-size: 8px;">18. Missing Docs</div>
                            <div></div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 20%;">
                            <div style="font-size: 8px;">19. Foreign Port of Lading</div>
                            <div>${getXMLValue('PortLading')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 20%;">
                            <div style="font-size: 8px;">20. U.S. Port of Unlading</div>
                            <div>${getXMLValue('PortUnlading')}</div>
                        </td>
                    </tr>
                </table>

                <!-- Location/Consignee Row -->
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="border: 1px solid black; padding: 3px; width: 25%;">
                            <div style="font-size: 8px;">21. Location of Goods / G.O. Number</div>
                            <div>${getXMLValue('LocnGoods')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 20%;">
                            <div style="font-size: 8px;">22. Consignee Number</div>
                            <div>${getXMLValue('UltConsNum')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 20%;">
                            <div style="font-size: 8px;">23. Importer Number</div>
                            <div>${getXMLValue('ImpNum')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 35%;">
                            <div style="font-size: 8px;">24. Reference Number</div>
                            <div style="font-size: 8px;">Shipper Reference No.: <span style="font-weight: bold;">${getXMLValue('ShipperRefNum')}</span></div>
                        </td>
                    </tr>
                </table>

                <!-- Names and Addresses -->
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="border: 1px solid black; padding: 5px; width: 50%; vertical-align: top;">
                            <div style="font-size: 8px;">25. Ultimate Consignee Name (Last, First, M.I.) and Address</div>
                            <div style="font-weight: bold;">${getXMLValue('UltConsName')}</div>
                            <div>${getXMLValue('UltConsAddrLin1')}</div>
                            <div>${getXMLValue('UltConsCity')} ${getXMLValue('UltConsState')} ${getXMLValue('UltConsZIP')}</div>
                            <div style="margin-top: 5px;">Shipper Reference No.: <span style="font-weight: bold;">${getXMLValue('ShipperRefNum')}</span></div>
                            <div>City: ${getXMLValue('UltConsCity')} State: ${getXMLValue('UltConsState')} Zip: ${getXMLValue('UltConsZIP')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 50%; vertical-align: top;">
                            <div style="font-size: 8px;">26. Importer of Record Name (Last, First, M.I.) and Address</div>
                            <div style="font-weight: bold;">${getXMLValue('ImpName')}</div>
                            <div>${getXMLValue('ImpAddrLin1')}</div>
                            <div style="margin-top: 5px;">City: ${getXMLValue('ImpCity')} State: ${getXMLValue('ImpState')} Zip: ${getXMLValue('ImpZIP')}</div>
                        </td>
                    </tr>
                </table>

                <!-- Line Items Section Header -->
                <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                    <tr>
                        <td rowspan="2" style="border: 1px solid black; padding: 2px; width: 5%; text-align: center; font-size: 8px;">27.<br>Line<br>No.</td>
                        <td colspan="2" style="border: 1px solid black; padding: 2px; font-size: 8px;">28. Description of Merchandise</td>
                        <td rowspan="2" style="border: 1px solid black; padding: 2px; width: 12%; text-align: center; font-size: 8px;">32.<br>A. Entered Value<br>B. CHGS<br>C. Relationship</td>
                        <td rowspan="2" style="border: 1px solid black; padding: 2px; width: 12%; text-align: center; font-size: 8px;">33.<br>A. HTSUS Rate<br>B. AD/CV Rate<br>C. IRC Rate<br>D. Visa Number</td>
                        <td colspan="2" rowspan="2" style="border: 1px solid black; padding: 2px; width: 15%; text-align: center; font-size: 8px;">34.<br>Duty and IR Tax<br><br>Dollars &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Cents</td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid black; padding: 2px; width: 28%; font-size: 8px;">29.<br>A. HTSUS No.<br>B. AD/CVD No.</td>
                        <td style="border: 1px solid black; padding: 2px; width: 28%; font-size: 8px;">30.<br>A. Gross Weight<br>B. Manifest Qty. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 31.<br>Net Quantity in<br>HTSUS Units</td>
                    </tr>
                </table>

                <!-- Line Item Data -->
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td rowspan="2" style="border: 1px solid black; padding: 3px; width: 5%; text-align: center; vertical-align: top;">
                            <div style="font-size: 8px;">001</div>
                        </td>
                        <td colspan="2" style="border: 1px solid black; padding: 3px; vertical-align: top;">
                            <div style="font-size: 8px;">
                                <div style="display: flex; justify-content: space-between;">
                                    <span>MASTER BILL/AWB</span>
                                    <span>HOUSE BILL</span>
                                </div>
                                <div style="display: flex; justify-content: space-between; margin-top: 2px;">
                                    <span style="font-weight: bold;">${masterBill || 'AAXFDEMRM2005738'}</span>
                                    <span style="font-weight: bold;">${houseBill || ''}</span>
                                </div>
                                <div style="margin-top: 5px;">EFFECTS US GOV EMP&FAMLY/EVACU</div>
                                <div>${getXMLValue('TarNum') || '9805.00.50'} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ${getXMLValue('GrossWt') || '1,850 KG'}</div>
                                <div style="margin-top: 3px;">VIN(S):</div>
                                <div>${getXMLValue('VIN') || 'MOCOBBRBCF905789'}</div>
                                <div>${vehicleDesc ? `${year} ${make} ${model}` : '2015 MERCEDES-BENZ GLK-CLASS'}</div>
                                <div>001IV &nbsp;&nbsp;&nbsp; ${getXMLValue('TotEntVal') || '11,050.00'}</div>
                                <div>=EV &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ${getXMLValue('TotEntVal') || '11,050'}</div>
                            </div>
                        </td>
                        <td rowspan="2" style="border: 1px solid black; padding: 3px; width: 12%; vertical-align: top;">
                            <div style="font-size: 8px;">
                                <div>SUBHOUSE BILL</div>
                                <div style="font-weight: bold;">${subHouseBill || ''}</div>
                                <div style="margin-top: 10px;">N</div>
                                <div style="font-weight: bold; text-align: right;">${getXMLValue('TotEntVal') || '11,050'}</div>
                                <div style="margin-top: 5px;">C 1</div>
                            </div>
                        </td>
                        <td rowspan="2" style="border: 1px solid black; padding: 3px; width: 12%; vertical-align: top;">
                            <div style="font-size: 8px;">
                                <div>BILL QTY</div>
                                <div style="font-weight: bold;">${billQty || '1PCE'}</div>
                                <div style="margin-top: 10px; text-align: center;">FREE</div>
                            </div>
                        </td>
                        <td colspan="2" rowspan="2" style="border: 1px solid black; padding: 3px; width: 15%; text-align: right; vertical-align: top;">
                            <div style="font-size: 8px;">FREE</div>
                        </td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid black; padding: 3px; width: 28%; vertical-align: top;">
                            <div style="font-size: 8px;">
                                <div>${getXMLValue('TarNum') || '9805.00.50'}</div>
                            </div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 28%; vertical-align: top;">
                            <div style="font-size: 8px;">
                                <div>${getXMLValue('GrossWt') || '1,850 KG'}</div>
                            </div>
                        </td>
                    </tr>
                </table>

                <!-- Totals Section -->
                <table style="width: 100%; border-collapse: collapse; margin-top: 5px;">
                    <tr>
                        <td rowspan="6" style="border: 1px solid black; padding: 3px; width: 20%; vertical-align: top;">
                            <div style="font-size: 8px;">Other Fee Summary (for Block 39)</div>
                            <div style="height: 40px;"></div>
                            <div style="font-size: 8px;">Total Other Fees</div>
                            <div style="font-size: 8px;">$&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;0.00</div>
                        </td>
                        <td rowspan="2" style="border: 1px solid black; padding: 3px; width: 20%; vertical-align: top;">
                            <div style="font-size: 8px;">35. Total Entered Value</div>
                            <div style="font-weight: bold; font-size: 9px; text-align: right;">$ ${getXMLValue('TotEntVal') || '11,050'}</div>
                            <div style="margin-top: 10px; font-size: 8px;">Total Other Fees</div>
                            <div style="font-size: 8px;">$&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;0.00</div>
                        </td>
                        <td colspan="2" rowspan="2" style="border: 1px solid black; padding: 3px; width: 40%; text-align: center; vertical-align: middle;">
                            <div style="font-size: 8px; font-weight: bold;">CBP USE ONLY</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; width: 10%; text-align: center; vertical-align: top;">
                            <div style="font-size: 9px; font-weight: bold;">TOTALS</div>
                        </td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid black; padding: 3px; text-align: right;">
                            <div style="font-size: 8px;">37. Duty</div>
                            <div style="font-size: 9px;">0.00</div>
                        </td>
                    </tr>
                    <tr>
                        <td rowspan="4" style="border: 1px solid black; padding: 3px; vertical-align: top;">
                            <div style="font-size: 8px;">36. Declaration of Importer of Record (Owner or Purchaser) or Authorized Agent</div>
                        </td>
                        <td style="border: 1px solid black; padding: 2px; font-size: 7px;">A. LIQ Code</td>
                        <td style="border: 1px solid black; padding: 2px; font-size: 7px;">B. Ascertained Duty</td>
                        <td style="border: 1px solid black; padding: 3px; text-align: right;">
                            <div style="font-size: 8px;">38. Tax</div>
                            <div style="font-size: 9px;">0.00</div>
                        </td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid black; padding: 3px; vertical-align: top;">
                            <div style="font-size: 8px;">REASON CODE</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px;">
                            <div style="font-size: 8px;">C. Ascertained Tax</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; text-align: right;">
                            <div style="font-size: 8px;">39. Other</div>
                            <div style="font-size: 9px;">0.00</div>
                        </td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid black; padding: 3px;">
                            <div style="font-size: 8px;">D. Ascertained Other</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px;">
                            <div style="font-size: 8px;">&nbsp;</div>
                        </td>
                        <td style="border: 1px solid black; padding: 3px; text-align: right;">
                            <div style="font-size: 8px;">40. Total</div>
                            <div style="font-size: 9px;">0.00</div>
                        </td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid black; padding: 3px;">
                            <div style="font-size: 8px;">E. Ascertained Total</div>
                        </td>
                        <td colspan="2" style="border: 1px solid black; padding: 3px;">
                            <div style="font-size: 8px;">&nbsp;</div>
                        </td>
                    </tr>
                </table>

                <!-- Declaration Section -->
                <div style="border: 1px solid black; padding: 6px; margin-top: 5px;">
                    <div style="font-size: 8px; line-height: 1.2;">
                        I declare that I am the ☐ importer of record and that the actual owner, purchaser, or consignee for CBP purposes is as shown above,
                        OR ☒ owner or purchaser or agent thereof. I further declare that the merchandise ☒ was obtained pursuant to a purchase or agreement to purchase and that the
                        prices set forth in the invoices are true, OR ☐ was not obtained pursuant to a purchase or agreement to purchase and the statements in the
                        invoices as to value or price are true to the best of my knowledge and belief. I also declare that the statements in the documents herein filed fully
                        disclose to the best of my knowledge and belief the true prices, values, quantities, rebates, drawbacks, fees, commissions, and royalties and are
                        true and correct, and that all goods or services provided to the seller of the merchandise either free or at reduced cost are fully disclosed.
                        I will immediately furnish to the appropriate CBP officer any information showing a different statement of facts.
                    </div>
                </div>

                <!-- Signature and Broker Section -->
                <table style="width: 100%; border-collapse: collapse; margin-top: 3px;">
                    <tr>
                        <td style="border: 1px solid black; padding: 4px; width: 60%; vertical-align: top;">
                            <div style="font-size: 8px;">41. Declarant Name (Last, First, M.I.) Title Signature Date</div>
                            <table style="width: 100%; margin-top: 10px;">
                                <tr>
                                    <td style="width: 40%;">
                                        <div style="font-size: 8px; border-bottom: 1px solid black; padding-bottom: 2px;">ALL WAYS INTERNATIONAL SHIPPING, INC., ATTY-IN-FAC</div>
                                        <div style="font-size: 7px; text-align: center;">Name</div>
                                    </td>
                                    <td style="width: 20%;">
                                        <div style="font-size: 8px; border-bottom: 1px solid black; padding-bottom: 2px;">&nbsp;</div>
                                        <div style="font-size: 7px; text-align: center;">Title</div>
                                    </td>
                                    <td style="width: 25%;">
                                        <div style="font-size: 8px; border-bottom: 1px solid black; padding-bottom: 2px;">&nbsp;</div>
                                        <div style="font-size: 7px; text-align: center;">Signature</div>
                                    </td>
                                    <td style="width: 15%;">
                                        <div style="font-size: 8px; border-bottom: 1px solid black; padding-bottom: 2px;">${formatDate(getXMLValue('EntryDate')) || '08/01/2020'}</div>
                                        <div style="font-size: 7px; text-align: center;">Date</div>
                                    </td>
                                </tr>
                            </table>
                        </td>
                        <td style="width: 40%;">
                            <table style="width: 100%; height: 100%; border-collapse: collapse;">
                                <tr>
                                    <td style="border: 1px solid black; padding: 5px; width: 70%; vertical-align: top;">
                                        <div style="font-size: 8px;">42. Broker/Filer Information Name (Last, First, M.I.) and Phone Number</div>
                                        <div style="font-size: 8px; margin-top: 3px;">
                                            ALL WAYS INTERNATIONAL SHIPPING, INC.<br>
                                            6610 TRIBUTARY ST.<br>
                                            SUITE 102<br>
                                            BALTIMORE MD 21224<br>
                                            410-631-1860
                                        </div>
                                    </td>
                                    <td style="border: 1px solid black; padding: 5px; width: 30%; vertical-align: top;">
                                        <div style="font-size: 8px;">43. Broker/Importer File Number</div>
                                        <div style="font-size: 9px; margin-top: 10px; font-weight: bold;">
                                            ${getXMLValue('BrokRefNum') || 'CH21356'}
                                        </div>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- Footer -->
                <div style="font-size: 7px; margin-top: 3px; text-align: center;">
                    CBP Form 7501 (05/22) Page 1 of 1
                </div>
            </div>
        </body>
        </html>
    `);
    formWindow.document.close();
}

// Helper function to format dates
function formatDate(dateString) {
    if (!dateString) return '-';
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
}

// Export for use in renderer.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { generateForm7501 };
}