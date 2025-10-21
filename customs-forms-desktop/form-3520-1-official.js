// EPA Form 3520-1 - Official Version
function generateForm3520Official(xmlDoc) {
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

    // Extract manufacturer info from PGALine entities if available
    const mfEntity = xmlDoc.querySelector('EntLinEntity[EntityCode="MF"]');
    const manufacturerName = mfEntity ? mfEntity.querySelector('Name')?.textContent.trim() : (make || 'NISSAN');

    // Create new window for the form
    const formWindow = window.open('', '_blank');

    // Start building the HTML document
    formWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>EPA Form 3520-1 - Declaration Form</title>
            <style>
                @page {
                    size: 8.5in 11in;
                    margin: 0.25in 0.4in;
                }

                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }

                body {
                    font-family: Arial, Helvetica, sans-serif;
                    font-size: 10px;
                    line-height: 1.3;
                    color: #000;
                    background: white;
                }

                .page {
                    width: 8.5in;
                    min-height: 11in;
                    padding: 0.25in 0.4in;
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
                        padding: 0.25in 0.4in;
                        page-break-after: always;
                    }
                }

                .header {
                    display: flex;
                    align-items: center;
                    margin-bottom: 10px;
                }

                .epa-logo {
                    width: 80px;
                    height: 60px;
                    margin-right: 20px;
                }

                .header-text {
                    flex: 1;
                    text-align: center;
                }

                .header-title {
                    font-size: 14px;
                    font-weight: bold;
                    margin-bottom: 3px;
                }

                .header-subtitle {
                    font-size: 12px;
                    font-weight: bold;
                }

                .header-contact {
                    font-size: 9px;
                    margin-top: 3px;
                }

                .omb-info {
                    position: absolute;
                    right: 0.4in;
                    top: 0.4in;
                    text-align: right;
                    font-size: 8px;
                    line-height: 1.2;
                }

                .instructions-box {
                    border: 1px solid #000;
                    padding: 8px;
                    margin: 10px 0;
                    font-size: 9px;
                    line-height: 1.3;
                    text-align: justify;
                }

                .form-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 10px 0;
                }

                .form-table td {
                    border: 1px solid #000;
                    padding: 5px;
                    vertical-align: top;
                }

                .field-label {
                    font-size: 9px;
                    font-weight: bold;
                    margin-bottom: 3px;
                }

                .field-value {
                    font-size: 11px;
                    font-weight: normal;
                    margin-top: 3px;
                }

                .checkbox-section {
                    margin: 10px 0;
                }

                .checkbox-item {
                    margin: 5px 0;
                    padding-left: 20px;
                    position: relative;
                }

                .checkbox-item input[type="checkbox"] {
                    position: absolute;
                    left: 0;
                    top: 2px;
                    width: 12px;
                    height: 12px;
                }

                .checkbox-label {
                    font-size: 9px;
                    line-height: 1.3;
                    display: block;
                    margin-left: 5px;
                }

                .section-header {
                    font-size: 10px;
                    font-weight: bold;
                    text-align: center;
                    background: #f0f0f0;
                    padding: 3px;
                    border: 1px solid #000;
                    margin: 10px 0 5px 0;
                }

                .certification-box {
                    border: 1px solid #000;
                    padding: 8px;
                    margin: 10px 0;
                    font-size: 9px;
                    line-height: 1.3;
                }

                .signature-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 10px;
                }

                .signature-table td {
                    border: 1px solid #000;
                    padding: 8px;
                    vertical-align: top;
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
                    Form Approved OMB 2060-0717<br>
                    Approval Expires July 31, 2020
                </div>

                <!-- Header with EPA Logo -->
                <div class="header">
                    <img src="epa-logo.png" alt="EPA" class="epa-logo">
                    <div class="header-text">
                        <div class="header-title">United States Environmental Protection Agency</div>
                        <div class="header-subtitle">Declaration Form</div>
                        <div class="header-subtitle">Importation of Motor Vehicles and Motor Vehicle Engines Subject to Federal Air Pollution Regulations</div>
                        <div class="header-contact">U.S. E.P.A., Compliance Division, 2000 Traverwood Drive, Ann Arbor, MI 48105 www.epa.gov/otaq/imports Phone (734) 214-4100 Fax (734) 214-4676</div>
                    </div>
                </div>

                <!-- Instructions -->
                <div class="instructions-box">
                    This form must be submitted to the U.S. Customs and Border Protection (Customs) (42 USC 7522, 7601; 19 CFR 12.73) for each motor vehicle
                    (including motorcycles, disassembled vehicles, kit cars, light-duty vehicle/motorcycle engines) imported into the U.S., except that this form is
                    not required for motor vehicles that are imported by their original manufacturer and are new and are covered by an EPA certificate of conformity and bear an EPA emission control label. One form per shipment may be used, with attachments including all information required to fully
                    describe each vehicle or engine as below. Check the box below indicating the provisions under which you are importing this vehicle or engine.
                    Offroad vehicles/engines and heavy-duty engines must use form 3520-21. Note: Although only imports using codes G, I, K, L, M-3, and O require specific written authorization from EPA, Customs may request EPA review of importer documentation and eligibility for any import using
                    this form. A nonconforming vehicle that is ineligible for the exemptions or exclusions listed below, must be imported through an independent
                    commercial importer (ICI) under codes A, C, J, or Z. For codes A, C, J, and Z, EPA does not authorize the release to the vehicle owner.
                </div>

                <!-- Penalties Box -->
                <div class="instructions-box" style="font-size: 8px;">
                    <strong>Penalties:</strong> Any person who knowingly makes any false or fraudulent statement, or omits or conceals a material fact can be fined up to $320,000 or imprisoned for up to 5 years, or both (18 USC 1001). Any person who improperly imports a motor vehicle (including a motorcycle) or engine may be fined up
                    to $44,539 per vehicle or engine (42 USC 7524), and may be subject to forfeiture of the entire importation bond, if applicable (40 CFR 85.1513), and the
                    U.S.Customs Service may seize the vehicle or engine (19 CFR 162.21).
                </div>

                <!-- Description Section -->
                <div class="section-header">Description and Declaration of Motor Vehicle or Motor Vehicle Engine (Note: Heavy-duty Engines must use form 3520-21)</div>

                <table class="form-table">
                    <tr>
                        <td style="width: 20%;">
                            <div class="field-label">1. Port code:</div>
                            <div class="field-value">${getXMLValue('PortEntry') || '2704'}</div>
                        </td>
                        <td style="width: 20%;">
                            <div class="field-label">2. Entry date:</div>
                            <div style="font-size: 8px;">(mm/dd/yyyy)</div>
                            <div class="field-value">${formatDate(getXMLValue('EntryDate')) || '08/27/2025'}</div>
                        </td>
                        <td style="width: 25%;">
                            <div class="field-label">3. Customs entry number:</div>
                            <div class="field-value">${getXMLValue('EntryNum') || '9TN-11950722'}</div>
                        </td>
                        <td style="width: 35%;">
                            <div class="field-label">4. Vehicle Identification Number (VIN), engine serial number, or Engine Family/Test Group Name:</div>
                            <div class="field-value">${getXMLValue('VIN') || '1N4BL4CV1NN300628'}</div>
                        </td>
                    </tr>
                    <tr>
                        <td colspan="2">
                            <div class="field-label">5. Manufacture date (mm/yyyy):</div>
                            <div class="field-value">01/${year || '2022'}</div>
                        </td>
                        <td>
                            <div class="field-label">6. Manufacture (make):</div>
                            <div class="field-value">${manufacturerName || 'NISSAN'}</div>
                        </td>
                        <td>
                            <div class="field-label">7. Model:</div>
                            <div class="field-value">${model || 'ALTIMA'}</div>
                        </td>
                    </tr>
                    <tr>
                        <td colspan="2">
                            <div class="field-label">8. ICI imports only, codes A, C, J, Z:</div>
                            <div class="field-value"></div>
                        </td>
                        <td colspan="2">
                            <div class="field-label">9. EPA Exemption Number, required for codes L, G, I, K, O:</div>
                            <div class="field-value"></div>
                        </td>
                    </tr>
                </table>

                <!-- Names and Addresses Section -->
                <div class="section-header">Names, Addresses, and Telephone Numbers of Relevant Parties</div>

                <div class="certification-box">
                    <strong>Certification:</strong> I certify that I have read and understand the purpose of this form, the penalties for falsely declaring information, or for providing misleading
                    information,or for concealing a material fact. The information I have provided is correct, and all required attachments are appended to this form. I authorize
                    EPA Enforcement Officers to conduct inspections or testing permitted by the Clean Air Act. I am the owner, importer, or agent for the owner or importer.
                </div>

                <table class="signature-table">
                    <tr>
                        <td style="width: 28%;">
                            <div class="field-label" style="font-size: 8px;">10. Importer (code B: must be certificate holder or their agent for shipments of new vehicles prior to introduction into commerce; codes A, C, J, Z: must be ICI):</div>
                            <div style="margin-top: 5px; font-size: 9px;">
                                <div>${getXMLValue('UltConsName') || 'CLEVELAND JAREN'}</div>
                                <div>${getXMLValue('UltConsAddrLin1') || '4136 GRAYFIELD LN'}</div>
                                <div>${getXMLValue('UltConsCity') || 'ORANGE PARK'}, ${getXMLValue('UltConsState') || 'FL'} ${getXMLValue('UltConsZIP') || '32065'}</div>
                            </div>
                        </td>
                        <td style="width: 28%;">
                            <div class="field-label" style="font-size: 8px;">11. Owner:</div>
                            <div style="margin-top: 5px; font-size: 9px;">
                                <div>${getXMLValue('UltConsName') || 'CLEVELAND JAREN'}</div>
                                <div>${getXMLValue('UltConsAddrLin1') || '4136 GRAYFIELD LN'}</div>
                                <div>${getXMLValue('UltConsCity') || 'ORANGE PARK'}, ${getXMLValue('UltConsState') || 'FL'} ${getXMLValue('UltConsZIP') || '32065'}</div>
                            </div>
                        </td>
                        <td style="width: 18%;">
                            <div class="field-label" style="font-size: 8px;">12. Storage contact:</div>
                            <div style="margin-top: 5px; font-size: 9px;">
                                <div>&nbsp;</div>
                                <div>&nbsp;</div>
                                <div>&nbsp;</div>
                            </div>
                        </td>
                        <td style="width: 26%; padding: 0;">
                            <table style="width: 100%; border-collapse: collapse;">
                                <tr>
                                    <td style="border: 1px solid #000; padding: 5px 8px; border-top: none; border-right: none; height: 40px;">
                                        <div class="field-label" style="font-size: 8px;">13. Signature:</div>
                                        <div style="border-bottom: 1px solid black; margin-top: 20px; margin-bottom: 3px;"></div>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="border: 1px solid #000; padding: 5px 8px; border-right: none;">
                                        <div class="field-label" style="font-size: 8px;">14. Date:</div>
                                        <div class="field-value" style="font-size: 9px;">${formatDate(getXMLValue('EntryDate')) || '08/27/2025'}</div>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="border: 1px solid #000; padding: 5px 8px; border-bottom: none; border-right: none;">
                                        <div class="field-label" style="font-size: 8px;">15. Name, company and phone (type or print):</div>
                                        <div style="font-size: 9px;">
                                            <div>${getXMLValue('UltConsName') || 'CLEVELAND JAREN'}</div>
                                            <div>${getXMLValue('UltConsAddrLin1') || '4136 GRAYFIELD LN'}</div>
                                            <div>${getXMLValue('UltConsCity') || 'ORANGE PARK'}, ${getXMLValue('UltConsState') || 'FL'} ${getXMLValue('UltConsZIP') || '32065'}</div>
                                        </div>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- U.S. conforming and "identical" vehicles Section -->
                <div class="section-header">U.S. conforming and "identical" vehicles</div>

                <div class="checkbox-section">
                    <div class="checkbox-item">
                        <input type="checkbox" id="codeB" checked>
                        <label for="codeB" class="checkbox-label">
                            <strong>code B - U.S. certified</strong> - unmodified vehicle bearing a U.S. EPA emission control label in engine compartment (or on motorcycle frame) in English.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeF">
                        <label for="codeF" class="checkbox-label">
                            <strong>code F - U.S. certified, catalyst restoration</strong> - U.S. certified vehicle as described above, except that the catalyst, oxygen sensors or fuel filler neck
                            restrictor were removed or damaged. The importer attests that the catalyst and oxygen sensors and fuel filler neck restrictor, as applicable, will be
                            re-installed or replaced after importation. If leaded gasoline was used, the importer attests that after importation (1) the fuel tank will be drained and
                            refilled with unleaded gasoline, (2) the catalyst and oxygen sensors, if they were left on the vehicle during use of the leaded gasoline, will be replaced,
                            and (3) the fuel filler neck restrictor will be checked and replaced as necessary. No bond or EPA approval is required.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeEE">
                        <label for="codeEE" class="checkbox-label">
                            <strong>code EE - identical in all material respects to a U.S. certified version</strong> - either 1) Canadian vehicle (proof required e.g. Canadian emission control
                            label, registration or title, or letter from the U.S. or Canadian manufacturer representative on letterhead verifying manufacture for sale in Canada) or
                            2) vehicle from any country with letter attached to this form from the manufacturer's U.S. representative on letterhead (not a dealer or mechanic) stating
                            that the vehicle is identical to a U.S. EPA certified version with respect to emissions. The importer attests that vehicle is being imported for purposes other
                            than resale or lease. For import of "identical" Canadian vehicles for resale, use code FF.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeFF">
                        <label for="codeFF" class="checkbox-label">
                            <strong>code FF - Canadian "identical" models imported for resale or lease</strong> - Canadian vehicle as described above appearing on EPA list of Canadian
                            "identical" models, imported for resale or lease. The importer attests that the importer will satisfy applicable labeling, warranty and CAFÉ requirements as
                            specified by EPA.
                        </label>
                    </div>
                </div>

                <!-- EPA exempted vehicles Section -->
                <div class="section-header">EPA exempted vehicles</div>

                <div class="checkbox-section">
                    <div class="checkbox-item">
                        <input type="checkbox" id="codeM">
                        <label for="codeM" class="checkbox-label">
                            <strong>code M - miscellaneous exemption</strong>, either 1) Canadian vehicle as described above (proof required) and the importer is either permanently emigrating to the U.S. or will reside in the U.S. for greater than one year under a worker or student visa, or 2) Canadian vehicle received by U.S. resident through
                            inheritance, or 3) EPA hardship letter based on unforseen and extraordinary circumstances is attached to this form.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeE">
                        <label for="codeE" class="checkbox-label">
                            <strong>code E - vehicle at least 21 years old</strong> (calendar year of manufacture subtracted from year of importation) and in original unmodified configuration is
                            either exempted or excluded from EPA emission requirements, depending on age. Vehicles at least 21 years old with replacement engines are not eligible
                            for this exemption unless they contain equivalent or newer EPA certified engines. Customs may require proof of vehicle age.
                        </label>
                    </div>
                </div>

                <!-- Footer -->
                <div style="position: absolute; bottom: 0.4in; left: 0.4in; right: 0.4in; font-size: 9px;">
                    EPA Form 3520-1 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Page 1 of 2
                </div>
            </div>

            <!-- Page 2 -->
            <div class="page">
                <!-- Header for Page 2 -->
                <div class="header">
                    <img src="epa-logo.png" alt="EPA" class="epa-logo">
                    <div class="header-text">
                        <div class="header-title">United States</div>
                        <div class="header-title">Environmental Protection Agency</div>
                    </div>
                </div>

                <!-- Excluded vehicles Section -->
                <div class="section-header">Excluded vehicles</div>

                <div class="checkbox-section">
                    <div class="checkbox-item">
                        <input type="checkbox" id="codeL">
                        <label for="codeL" class="checkbox-label">
                            <strong>code L - racing vehicle</strong> as determined by EPA and may not be registered or licensed for use on or operated on public roads or highways (40 CFR
                            85.1511(e)). EPA letter of approval must be attached to this form.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeU">
                        <label for="codeU" class="checkbox-label">
                            <strong>code U -2005 model year (or older) motorcycle, scooter or moped</strong> with engine displacement less than 50cc and with rated speed greater than
                            5000 rpm.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeW">
                        <label for="codeW" class="checkbox-label">
                            <strong>code W - non-chassis-mounted engine</strong> to be used in a light-duty vehicle or light-duty truck or motorcycle which is currently covered by an EPA certificate or will be covered by an EPA certificate prior to introduction into commerce.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeY">
                        <label for="codeY" class="checkbox-label">
                            <strong>code Y - unregulated fuel</strong> - a vehicle that: (1) for model years earlier than 1991 operates on fuel other than gasoline or diesel fuel, or (2) for 1991-
                            1996 model years operates on fuel other than gasoline or diesel or methanol fuel, or (3) for 1997 and later model years operates on fuel other than gasoline or diesel or methanol or ethanol or compressed natural gas (CNG) or liquid petroleum gas (LPG), including propane. This exemption does not apply to
                            2004 and later model year vehicles.
                        </label>
                    </div>
                </div>

                <!-- Temporary imports Section -->
                <div class="section-header">Temporary imports</div>

                <div class="checkbox-section">
                    <div class="checkbox-item">
                        <input type="checkbox" id="codeG">
                        <label for="codeG" class="checkbox-label">
                            <strong>code G - imported for repair or alteration</strong> in accordance with 40 CFR 85.1511(b)(1). May not be registered or licensed for use on, or operated on public roads or highways, or sold or leased in the U.S. Customs bond required. EPA requests that the vehicle be bonded for at least its full value. EPA letter
                            of approval must be attached to this form.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeI">
                        <label for="codeI" class="checkbox-label">
                            <strong>code I - imported for testing purposes</strong> in accordance with 40 CFR 85.1511(b)(2). May not be registered or licensed for use on or operated on public
                            roads or highways (except operation that is integral to the purpose of the testing program) or sold or leased in the U.S. Customs bond required. EPA
                            requests that the vehicle be bonded for at least its full value. EPA letter of approval must be attached to this form.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeK">
                        <label for="codeK" class="checkbox-label">
                            <strong>code K - imported for display</strong> (solely for public or business purposes, and not for private purposes or U.S. market sales promotions) in accordance
                            with 40 CFR 85.1511(b)(4). May not be registered or licensed for use on or operated on public roads or highways (except operation that is integral to the
                            purpose of the display) or sold or leased in the U.S. Customs bond required. EPA requests that the vehicle be bonded for at least its full value. EPA letter
                            of approval must be attached to this form.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeN">
                        <label for="codeN" class="checkbox-label">
                            <strong>code N - imported by member of the armed forces</strong> or personnel of a foreign government on assignment to the U.S., for whom free entry has been
                            authorized in writing by the U.S. Department of State, or a member of the armed forces of a foreign country with official orders for duty in the U.S.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeO">
                        <label for="codeO" class="checkbox-label">
                            <strong>code O - imported by nonresident for personal use</strong> by an individual for a period up to a year. EPA letter of approval must be attached to this form.
                        </label>
                    </div>
                </div>

                <!-- Independent commercial importer (ICI) imports Section -->
                <div class="section-header">Independent commercial importer (ICI) imports</div>

                <div class="checkbox-section">
                    <div class="checkbox-item">
                        <input type="checkbox" id="codeA">
                        <label for="codeA" class="checkbox-label">
                            <strong>code A - imported by an ICI for modifications</strong> in accordance with a valid EPA certificate of conformity issued for the specific make, model, and model
                            year in accordance with 40 CFR 85.1505.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeC">
                        <label for="codeC" class="checkbox-label">
                            <strong>code C - imported by an ICI for modification and testing</strong> in accordance with 40 CFR 85.1509. Vehicle must be at least 6 years old.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeJ">
                        <label for="codeJ" class="checkbox-label">
                            <strong>code J - imported by an ICI for the purpose of pre-certification testing</strong> in order to obtain an EPA certificate of conformity. No EPA approval is required.
                            The ICI has 180 days to obtain a certificate or export (40 CFR 85.1511(b)(3)). Customs bond required.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeZ">
                        <label for="codeZ" class="checkbox-label">
                            <strong>code Z - imported by an ICI for the purpose of modifying</strong> to be identical to an original equipment manufacturer (OEM) certified version in accordance
                            with written instructions from the OEM that are specific to the vehicle being imported.
                        </label>
                    </div>
                </div>

                <!-- OEM imports Section -->
                <div class="section-header">OEM imports</div>

                <div class="checkbox-section">
                    <div class="checkbox-item">
                        <input type="checkbox" id="codeH">
                        <label for="codeH" class="checkbox-label">
                            <strong>code H - imported, owned, and controlled directly by an original equipment manufacturer (OEM)</strong> on EPA list of OEM certificate holders provided to
                            Customs, for research, development or testing purposes in accordance with 40 CFR 85.1706. This is a temporary exemption without time limit. If the
                            vehicle is subsequently covered by an applicable EPA certificate of conformity, it is released from the restrictions of this exemption.
                        </label>
                    </div>

                    <div class="checkbox-item">
                        <input type="checkbox" id="codeQ">
                        <label for="codeQ" class="checkbox-label">
                            <strong>code Q - imported, owned, and controlled directly by an original equipment manufacturer (OEM)</strong> on EPA list of OEM certificate holders provided to
                            Customs, for storage pending receipt of the applicable EPA certificate of conformity, which is pending and imminent. Use of this code is no longer permitted once EPA has issued the applicable certificate of conformity.
                        </label>
                    </div>
                </div>

                <!-- U.S. Department of Transportation Requirements -->
                <div class="instructions-box" style="margin-top: 20px;">
                    <strong>U.S. Department of Transportation Requirements</strong><br>
                    Note: Importers of vehicles that are primarily manufactured for use on public roads must also file an HS-7 Declaration form to identify the basis for the
                    vehicle's admission under the laws administered by the U.S. Department of Transportation. For more information, see www.nhtsa.dot.gov/cars/rules/import/.
                </div>

                <!-- Paperwork Reduction Act Notice -->
                <div class="instructions-box" style="font-size: 8px;">
                    <strong>Paperwork Reduction Act Notice</strong><br>
                    This information is collected to ensure that motor vehicles and engines imported into the U.S. conform with applicable emission requirements. Responses
                    to this collection are mandatory (40 CFR 85.1501 et seq., and Clean Air Act Sections 203 and 208). Information submitted to the Agency under a claim of
                    confidentiality will be safeguarded according to policies set forth in Title 40, Chapter 1, Part 2, Subpart B. The public reporting and recordkeeping burden
                    for this collection of information is estimated to average 30 minutes per response. Burden means the total time, effort, or financial resources expended by
                    persons to generate, maintain, retain, or disclose or provide information to or for a Federal agency. This includes the time needed to review instructions;
                    develop, acquire, install, and utilize technology and systems for the purposes of collecting, validating, and verifying information, processing and maintaining information, and disclosing and providing information; adjust the existing ways to comply with any previously applicable instructions and requirements;
                    train personnel to be able to respond to a collection of information; search data sources; complete and review the collection of information; and transmit or
                    otherwise disclose the information. An agency may not conduct or sponsor, and a person is not required to respond to, a collection of information unless it
                    displays a currently valid OMB control number. Send comments on the Agency's need for this information, the accuracy of the provided burden estimates,
                    and any suggested methods for minimizing respondent burden, including through the use of automated collection techniques to the Director, Collection
                    Strategies Division, U.S. Environmental Protection Agency (2822), 1200 Pennsylvania Ave., NW, Washington, D.C. 20460. Include the OMB control
                    number in any correspondence. Do not send the completed form to this address.
                </div>

                <!-- Footer -->
                <div style="position: absolute; bottom: 0.4in; left: 0.4in; right: 0.4in; font-size: 9px;">
                    EPA Form 3520-1 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Page 2 of 2
                </div>
            </div>
        </body>
        </html>
    `);

    formWindow.document.close();
}

// Export for use in renderer.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { generateForm3520Official };
}