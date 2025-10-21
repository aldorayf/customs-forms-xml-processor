// DOT Form HS-7 - NHTSA Vehicle Import Declaration
function generateFormHS7(xmlDoc) {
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

    // Create new window for the form
    const formWindow = window.open('', '_blank');
    formWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>DOT Form HS-7 - Vehicle Import Declaration</title>
            <style>
                @page { size: 8.5in 11in; margin: 0.5in; }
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
            <div style="font-family: Arial, sans-serif; font-size: 11px; padding: 20px; max-width: 8.5in; margin: 0 auto;">
                <!-- Header with DOT Logo -->
                <div style="text-align: center; margin-bottom: 20px;">
                    <div style="display: flex; justify-content: center; align-items: center; gap: 20px;">
                        <!-- DOT Shield Logo -->
                        <svg width="40" height="40" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 2 L35 10 L35 28 L20 38 L5 28 L5 10 Z" fill="none" stroke="#000" stroke-width="2"/>
                            <text x="20" y="24" text-anchor="middle" font-size="10" fill="#000">DOT</text>
                        </svg>
                        <div>
                            <div style="font-weight: bold; font-size: 14px;">— DECLARATION —</div>
                            <div style="margin-top: 5px;">Importation of Motor Vehicles and Motor Vehicle Equipment Subject to</div>
                            <div>Federal Motor Vehicle Safety, Bumper and Theft Prevention Standards</div>
                        </div>
                    </div>
                    <div style="text-align: right; font-size: 9px; margin-top: 10px;">
                        OMB No. 2127-0002<br>
                        Public Law 100—562<br>
                        49 USC Chap. 301
                    </div>
                </div>

                <!-- Main Form Table -->
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="border: 1px solid black; padding: 5px; width: 20%;">
                            <div style="font-size: 9px;">PORT OF ENTRY</div>
                            <div style="font-weight: bold;">${getXMLValue('PortEntry')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 20%;">
                            <div style="font-size: 9px;">CUSTOMS PORT CODE</div>
                            <div style="font-weight: bold;">${getXMLValue('PortUnlading')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 20%;">
                            <div style="font-size: 9px;">CUSTOMS ENTRY NO.</div>
                            <div style="font-weight: bold;">${getXMLValue('EntryNum')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 20%;">
                            <div style="font-size: 9px;">ENTRY DATE</div>
                            <div style="font-weight: bold;">${formatDate(getXMLValue('EntryDate'))}</div>
                        </td>
                    </tr>
                </table>

                <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                    <tr>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px;">MAKE OF VEHICLE</div>
                            <div style="font-weight: bold;">${make || 'Vehicle Make'}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px;">MODEL</div>
                            <div style="font-weight: bold;">${model || 'Vehicle Model'}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px;">YEAR</div>
                            <div style="font-weight: bold;">${year || 'veh yr'}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px;">VEHICLE IDENTIFICATION NUMBER (VIN)</div>
                            <div style="font-weight: bold;">${getXMLValue('VIN') || 'VIN'}</div>
                        </td>
                    </tr>
                </table>

                <div style="font-size: 9px; margin: 10px 0;">
                    REGISTERED IMPORTER NAME AND/OR NHTSA REGISTRATION NUMBER (Required when Box 3 is checked) <span style="margin-left: 50px;">VEHICLE ELIGIBILITY NO. (Box 3)</span>
                </div>

                <!-- Description Section -->
                <div style="border: 1px solid black; padding: 10px; margin-top: 10px;">
                    <div style="font-size: 9px; font-weight: bold;">DESCRIPTION OF MERCHANDISE IF MOTOR VEHICLE EQUIPMENT</div>
                    <div style="margin-top: 5px;">ONE AUTO</div>
                </div>

                <!-- Checkboxes Section -->
                <div style="margin-top: 15px;">
                    <div style="margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" checked style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>1.</strong> The vehicle is 25 or more years old or the equipment item was manufactured on a date when no
                                applicable Federal Motor Vehicle Safety Standard or Theft Prevention Standard was in effect.<br>
                                Date of manufacture: ________[591.5(i)]
                            </span>
                        </label>
                    </div>

                    <div style="margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>2.A.</strong> The vehicle or equipment item conforms to all applicable Federal Motor Vehicle Safety Standards
                                (or the vehicle does not conform solely because readily attachable equipment items that will be
                                attached in the United States [at which time it will be certified by the RI and the missing
                                equipment will be installed] before it is first sold to a purchaser for purposes other than resale) are not
                                attached and the required statement from the manufacturer to this effect is permanently affixed by the original manufacturer to the vehicle or affixed by the manufacturer
                                to the equipment item or its delivery container in accordance with applicable National Highway
                                Traffic Safety Administration regulations [591.5(i)], [591.6(c)] and [591.5(d)(3)].
                            </span>
                        </label>
                    </div>

                    <div style="margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>2.B.</strong> The vehicle conforms to all applicable Federal Motor Vehicle Safety Standards, except for the
                                labeling requirements of Standards 101 and 110 or 120, and/or the marking requirements of
                                Standards 115, 118, 120, 209 and/or 302, and I will affix the required labeling and/or marking
                                within 45 days of entry. [591.6(d)]
                            </span>
                        </label>
                    </div>

                    <div style="margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>2.C.</strong> The vehicle or equipment was not manufactured primarily for use on the public roads and thus
                                is not a motor vehicle or motor vehicle equipment item subject to the Federal Motor Vehicle Safety
                                Standards. [591.5(j)]
                            </span>
                        </label>
                    </div>

                    <div style="margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>3.</strong> The vehicle or equipment item does not conform to all applicable Federal Motor Vehicle Safety
                                and Bumper Standards, but will be brought into conformity within 120 days after entry. I am
                                an Independent Commercial Importer registered with the National Highway Traffic Safety
                                Administration, or I have a contract with a registered importer to modify and certify the
                                vehicle, and I will present the vehicle to the National Highway Traffic Safety Administration
                                when and where I am directed to do so. [591.6(f)]
                            </span>
                        </label>
                    </div>

                    <div style="margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>4.</strong> The vehicle or equipment item conforms to the Federal Motor Vehicle Safety, Bumper and Theft
                                Prevention Standards, and bears manufacturer's label or tag certifying such conformity, affixed
                                pursuant to 49 CFR Parts 567 and 568. [591.5(a)]
                            </span>
                        </label>
                    </div>

                    <div style="margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>5.</strong> The vehicle is being returned to the United States and was not substantially altered while abroad.
                                The vehicle identification number and original manufacturer's certification label must be present. [591.5(e)]
                            </span>
                        </label>
                    </div>

                    <div style="margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>6.</strong> The vehicle was certified by its original manufacturer as conforming to all applicable Canadian
                                Motor Vehicle Safety Standards and its original manufacturer's certification label affixed to the
                                vehicle permanently states in English and French that the vehicle conforms to all applicable
                                Canadian Motor Vehicle Safety Standards at the time of manufacture. [591.5(g)]
                            </span>
                        </label>
                    </div>

                    <div style="margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>7.</strong> The vehicle or equipment does not conform to all applicable Federal Motor Vehicle Safety and
                                Bumper Standards, but is being imported solely for the purpose of research, investigations,
                                show or display, demonstrations, tests, or competitive racing events, and will not be licensed for
                                use, or driven on public roads. In the case of Box 7a, I have obtained written permission from
                                NHTSA. [591.7]
                            </span>
                        </label>
                    </div>

                    <div style="margin-left: 20px; margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>7a.</strong> The vehicle will be destroyed or exported within 30 days of entry, unless written permission
                                is obtained from NHTSA. [591.7(a)]
                            </span>
                        </label>
                    </div>

                    <div style="margin-left: 20px; margin-bottom: 10px;">
                        <label style="display: flex; gap: 5px;">
                            <input type="checkbox" style="margin-top: 2px;">
                            <span style="font-size: 9px;">
                                <strong>7b.</strong> The vehicle will be destroyed or exported within 1 year of entry. [591.7(b)]
                            </span>
                        </label>
                    </div>
                </div>

                <!-- Attachment Section -->
                <div style="margin-top: 15px; font-size: 9px;">
                    <strong>Attachment:</strong> Copy of manufacturer's confirmation letter<br>
                    <strong>Attachment:</strong> Copy of NHTSA permission letter if the importer is not an original manufacturer of motor vehicles<br>
                    (or a wholly owned subsidiary thereof) that was registered with applicable National Highway Administration vehicle
                    marking and identification regulations [591.6(f)] [591.6(g)]
                </div>

                <!-- Signature Section -->
                <div style="border: 1px solid black; padding: 10px; margin-top: 20px;">
                    <table style="width: 100%;">
                        <tr>
                            <td style="width: 50%; vertical-align: top;">
                                <div style="font-size: 9px;">NAME OF IMPORTER (Please type)</div>
                                <div style="font-weight: bold; margin-top: 5px;">${getXMLValue('ImpName')}</div>
                            </td>
                            <td style="width: 50%; vertical-align: top;">
                                <div style="font-size: 9px;">IMPORTER'S ADDRESS (Street, City, State, Zip Code)</div>
                                <div style="font-weight: bold; margin-top: 5px;">
                                    ${getXMLValue('ImpAddrLin1')}<br>
                                    ${getXMLValue('ImpCity')}, ${getXMLValue('ImpState')} ${getXMLValue('ImpZIP')}
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding-top: 10px;">
                                <div style="font-size: 9px;">NAME OF DECLARANT (Please type)</div>
                                <div style="font-weight: bold; margin-top: 5px;">${getXMLValue('ImpName')}</div>
                            </td>
                            <td style="padding-top: 10px;">
                                <div style="font-size: 9px;">DECLARANT'S ADDRESS</div>
                                <div style="font-weight: bold; margin-top: 5px;">
                                    ${getXMLValue('ImpAddrLin1')}<br>
                                    ${getXMLValue('ImpCity')}, ${getXMLValue('ImpState')} ${getXMLValue('ImpZIP')}
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding-top: 10px;">
                                <div style="font-size: 9px;">DECLARANT'S CAPACITY</div>
                                <div style="font-weight: bold; margin-top: 5px;">ATTY-IN-FACT</div>
                            </td>
                            <td style="padding-top: 10px;">
                                <div style="font-size: 9px;">DECLARANT'S SIGNATURE</div>
                                <div style="border-bottom: 1px solid black; margin-top: 20px;"></div>
                                <div style="font-size: 9px; text-align: right; margin-top: 5px;">
                                    DATE SIGNED<br>
                                    <span style="font-weight: bold;">${formatDate(getXMLValue('EntryDate')) || "TODAY'S DATE"}</span>
                                </div>
                            </td>
                        </tr>
                    </table>
                </div>

                <!-- EPA Requirements -->
                <div style="font-size: 8px; margin-top: 20px; padding: 10px; border: 1px solid black;">
                    EPA Requirements: Importers of motor vehicles/engines and nonroad vehicles/engines/equipment must also submit EPA Form 3520-1 or 3520-21 to U.S.
                    Customs and Border Protection to identify the basis for importation into the United States and U.S. admission under the laws administered by the United States
                    Environmental Protection Agency. For more information, please see www.epa.gov/otaq/imports/index.htm
                </div>

                <!-- Footer -->
                <div style="font-size: 8px; margin-top: 10px;">
                    <div>HS-7 (Rev. 05-2006)</div>
                    <div style="text-align: right;">OVER</div>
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
    module.exports = { generateFormHS7 };
}