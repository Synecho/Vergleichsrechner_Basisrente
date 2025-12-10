class ETFProduct {
    constructor(name, ter, orderFees, expectedReturn, dynamicIncrease) {
        this.name = name;
        this.ter = ter;
        this.orderFees = orderFees;
        this.expectedReturn = expectedReturn;
        this.dynamicIncrease = dynamicIncrease;
    }
}

class PensionProduct {
    constructor(name, expectedReturn, dynamicIncrease, useEffectiveCosts = false, effectiveCosts = 0, ter = 0, initialCosts = 0, adminFees = 0, guaranteedReturn = 0, surplusParticipation = 0, applyCostsToSurplus = false) {
        this.name = name;
        this.expectedReturn = expectedReturn;
        this.dynamicIncrease = dynamicIncrease;
        this.useEffectiveCosts = useEffectiveCosts;
        this.effectiveCosts = effectiveCosts;
        this.ter = ter;
        this.initialCosts = initialCosts;
        this.adminFees = adminFees;
        // Eigenschaften für Überschussbeteiligung
        this.guaranteedReturn = guaranteedReturn;
        this.surplusParticipation = surplusParticipation;
        this.applyCostsToSurplus = applyCostsToSurplus;
        this.useSurplusParticipation = false; // Wird später gesetzt
    }

    getTotalCosts() {
        return this.useEffectiveCosts ? this.effectiveCosts : (this.ter + this.adminFees);
    }

    // Berechnet effektive Rendite unter Berücksichtigung der Überschussbeteiligung
    getEffectiveReturn() {
        if (this.useSurplusParticipation && this.guaranteedReturn > 0 && this.surplusParticipation > 0) {
            // Überschussbeteiligung-Modus
            const guaranteedNet = this.guaranteedReturn;
            
            if (this.applyCostsToSurplus && this.useEffectiveCosts) {
                // Kosten nur vom Überschuss abziehen
                const surplusNet = Math.max(0, this.surplusParticipation - this.effectiveCosts);
                return guaranteedNet + surplusNet;
            } else if (this.useEffectiveCosts) {
                // Kosten von Gesamtrendite abziehen (Standard)
                return (this.guaranteedReturn + this.surplusParticipation) - this.effectiveCosts;
            } else {
                // Detailkosten
                return (this.guaranteedReturn + this.surplusParticipation) - (this.ter + this.adminFees);
            }
        } else {
            // Standard-Modus: Normale Kostenbehandlung
            if (this.useEffectiveCosts) {
                return this.expectedReturn - this.effectiveCosts;
            } else {
                return this.expectedReturn - (this.ter + this.adminFees);
            }
        }
    }
}

class PensionCalculator {
    constructor() {
        this.productCounter = 0; // Startet bei 0, wird in addProduct() erhöht
        this.etfCounter = 1;
        this.etfPresets = {
            'msci-world': {
                name: 'MSCI World ETF (IE00B4L5Y983)',
                ter: 0.20,
                orderFees: 0.00, // Kostenlos bei Trade Republic
                expectedReturn: 8.0
            },
            'ftse-all-world': {
                name: 'FTSE All-World ETF (IE00BK5BQT80)',
                ter: 0.22,
                orderFees: 0.00,
                expectedReturn: 7.8
            },
            'msci-emerging': {
                name: 'MSCI Emerging Markets (IE00B4L5YC18)',
                ter: 0.18,
                orderFees: 0.00,
                expectedReturn: 5.5
            },
            'sp500': {
                name: 'S&P 500 ETF (IE00B5BMR087)',
                ter: 0.07,
                orderFees: 0.00,
                expectedReturn: 9.0
            },
            'sp100': {
                name: 'S&P 100 ETF (IE00B5BMR749)',
                ter: 0.07,
                orderFees: 0.00,
                expectedReturn: 8.5
            },
            'sp400': {
                name: 'S&P 400 MidCap ETF (IE00B3VWN518)',
                ter: 0.40,
                orderFees: 0.00,
                expectedReturn: 8.8
            },
            'sp600': {
                name: 'S&P 600 SmallCap ETF (IE00B42W4L06)',
                ter: 0.40,
                orderFees: 0.00,
                expectedReturn: 9.5
            },
            'euro-stoxx': {
                name: 'Euro Stoxx 50 (IE00B4L5ZD05)',
                ter: 0.09,
                orderFees: 0.00,
                expectedReturn: 6.0
            },
            'nasdaq': {
                name: 'Nasdaq 100 ETF (IE00B53SZB19)',
                ter: 0.31,
                orderFees: 0.00,
                expectedReturn: 11.0
            },
            'dax': {
                name: 'DAX ETF (DE0005933931)',
                ter: 0.16,
                orderFees: 0.00,
                expectedReturn: 6.5
            }
        };
        this.initializeEventListeners();
        this.initializeDefaultProduct();
        this.initializeDefaultETF();
    }

    initializeDefaultProduct() {
        document.addEventListener('DOMContentLoaded', () => {
            // Füge das erste Produkt hinzu, wenn noch keines vorhanden ist
            if (!document.querySelector('.product-item')) {
                this.addProduct();
            }
        });
    }

    initializeDefaultETF() {
        document.addEventListener('DOMContentLoaded', () => {
            document.querySelectorAll('#etf1 input').forEach(input => {
                input.addEventListener('change', () => this.updateCalculations());
            });
        });
    }

    addProduct() {
        this.productCounter++;
        const productHtml = `
            <div class="product-item" id="product${this.productCounter}">
                <h3>Produkt ${this.productCounter}</h3>
                <div class="input-group">
                    <label for="productName${this.productCounter}">Produktname:</label>
                    <input type="text" id="productName${this.productCounter}" value="Produkt ${this.productCounter}" required>
                </div>
                <div class="input-group">
                    <label>
                        <input type="checkbox" id="useDetailedCosts${this.productCounter}">
                        Detaillierte Kosten verwenden
                    </label>
                    <small>Bei Aktivierung: Separate Eingabe von Abschluss-, Verwaltungs- und Fondskosten</small>
                </div>
                <div class="effective-costs" id="effective-costs-${this.productCounter}">
                    <div class="input-group">
                        <label for="effectiveCosts${this.productCounter}">Effektivkosten (%):</label>
                        <input type="number" id="effectiveCosts${this.productCounter}" step="0.01" min="0" value="2.4" required>
                        <small>Jährliche Gesamtkosten in Prozent</small>
                    </div>
                </div>
                <div class="detailed-costs" id="detailed-costs-${this.productCounter}" style="display: none;">
                    <div class="input-group">
                        <label for="ter${this.productCounter}">TER (%):</label>
                        <input type="number" id="ter${this.productCounter}" step="0.01" min="0" value="0.5" required>
                        <small>Jährliche Fondsmanagementkosten</small>
                    </div>
                    <div class="input-group">
                        <label for="initialCosts${this.productCounter}">Abschlusskosten (%):</label>
                        <input type="number" id="initialCosts${this.productCounter}" step="0.1" min="0" value="1.5" required>
                        <small>Einmalige Kosten bei Vertragsabschluss</small>
                    </div>
                    <div class="input-group">
                        <label for="adminFees${this.productCounter}">Verwaltungsgebühren (%):</label>
                        <input type="number" id="adminFees${this.productCounter}" step="0.01" min="0" value="0.25" required>
                        <small>Jährliche Verwaltungskosten</small>
                    </div>
                </div>
                
                <!-- Überschussbeteiligung Sektion -->
                <div class="input-group">
                    <label>
                        <input type="checkbox" id="useSurplusParticipation${this.productCounter}">
                        Überschussbeteiligung berücksichtigen
                    </label>
                </div>
                <div class="surplus-participation" id="surplus-participation-${this.productCounter}" style="display: none;">
                    <div class="input-group">
                        <label for="guaranteedReturn${this.productCounter}">Garantierte Rendite (%):</label>
                        <input type="number" id="guaranteedReturn${this.productCounter}" step="0.1" min="0" value="3.0" required>
                    </div>
                    <div class="input-group">
                        <label for="surplusReturn${this.productCounter}">Überschussbeteiligung (%):</label>
                        <input type="number" id="surplusReturn${this.productCounter}" step="0.1" min="0" value="5.0" required>
                    </div>
                    <div class="input-group">
                        <label>
                            <input type="checkbox" id="applyCostsToSurplusOnly${this.productCounter}">
                            Effektivkosten nur vom Überschuss abziehen
                        </label>
                        <small>Wenn aktiviert, werden Kosten nur von der Überschussbeteiligung abgezogen, nicht von der garantierten Rendite</small>
                    </div>
                </div>
                
                <div class="input-group">
                    <label for="expectedReturn${this.productCounter}">Erwartete Rendite (%):</label>
                    <input type="number" id="expectedReturn${this.productCounter}" step="0.1" min="0" value="8.0" required>
                </div>
                <div class="input-group">
                    <label for="dynamicIncrease${this.productCounter}">Jährliche Dynamik (%):</label>
                    <input type="number" id="dynamicIncrease${this.productCounter}" step="0.1" min="0" max="10" value="3" required>
                    <small>Jährliche Erhöhung des Beitrags</small>
                </div>
                <button class="btn-delete" onclick="calculator.removeProduct(${this.productCounter})">Produkt entfernen</button>
            </div>
        `;
        document.getElementById('productsList').insertAdjacentHTML('beforeend', productHtml);

        // Event-Listener für die Checkbox hinzufügen
        const checkbox = document.getElementById(`useDetailedCosts${this.productCounter}`);
        const detailedCosts = document.getElementById(`detailed-costs-${this.productCounter}`);
        const effectiveCosts = document.getElementById(`effective-costs-${this.productCounter}`);
        
        checkbox.addEventListener('change', () => {
            detailedCosts.style.display = checkbox.checked ? 'block' : 'none';
            effectiveCosts.style.display = checkbox.checked ? 'none' : 'block';
            this.updateCalculations();
        });

        // Event-Listener für Überschussbeteiligung
        const surplusCheckbox = document.getElementById(`useSurplusParticipation${this.productCounter}`);
        const surplusSection = document.getElementById(`surplus-participation-${this.productCounter}`);
        
        surplusCheckbox.addEventListener('change', () => {
            surplusSection.style.display = surplusCheckbox.checked ? 'block' : 'none';
            this.updateCalculations();
        });

        // Event-Listener für alle Input-Felder des neuen Produkts hinzufügen
        const newProduct = document.getElementById(`product${this.productCounter}`);
        newProduct.querySelectorAll('input').forEach(input => {
            input.addEventListener('change', () => this.updateCalculations());
        });
        
        // Berechnungen aktualisieren
        this.updateCalculations();
    }

    addETF() {
        this.etfCounter++;
        const etfHtml = `
            <div class="etf-item" id="etf${this.etfCounter}">
                <h3>ETF ${this.etfCounter}</h3>
                <div class="input-group">
                    <label for="etfPreset${this.etfCounter}">ETF auswählen</label>
                    <select id="etfPreset${this.etfCounter}" onchange="calculator.applyETFPreset(${this.etfCounter})">
                        <option value="">Beispiel-ETF auswählen...</option>
                        <option value="msci-world">MSCI World (IE00B4L5Y983)</option>
                        <option value="ftse-all-world">FTSE All-World (IE00BK5BQT80)</option>
                        <option value="sp500">S&P 500 (IE00B5BMR087)</option>
                        <option value="sp100">S&P 100 (IE00B5BMR749)</option>
                        <option value="sp400">S&P 400 MidCap (IE00B3VWN518)</option>
                        <option value="sp600">S&P 600 SmallCap (IE00B42W4L06)</option>
                        <option value="nasdaq">Nasdaq 100 (IE00B53SZB19)</option>
                        <option value="euro-stoxx">Euro Stoxx 50 (IE00B4L5ZD05)</option>
                        <option value="dax">DAX (DE0005933931)</option>
                        <option value="msci-emerging">MSCI Emerging Markets (IE00B4L5YC18)</option>
                        <option value="custom">Benutzerdefiniert</option>
                    </select>
                </div>
                <div class="input-group">
                    <label for="taxInvestmentName${this.etfCounter}">Name der Investition</label>
                    <input type="text" 
                           id="taxInvestmentName${this.etfCounter}" 
                           placeholder="z.B. MSCI World ETF" 
                           required>
                </div>
                <div class="etf-costs">
                    <div class="params-grid">
                        <div class="input-group compact">
                            <label for="etfTER${this.etfCounter}">TER</label>
                            <div class="input-wrapper">
                                <input type="number" id="etfTER${this.etfCounter}" step="0.01" min="0" value="0.22" required>
                                <span class="unit">%</span>
                            </div>
                        </div>
                        <div class="input-group compact">
                            <label for="etfOrderFees${this.etfCounter}">Kaufgebühr</label>
                            <div class="input-wrapper">
                                <input type="number" id="etfOrderFees${this.etfCounter}" step="0.01" min="0" value="0" required>
                                <span class="unit">%</span>
                            </div>
                        </div>
                        <div class="input-group compact">
                            <label for="etfExpectedReturn${this.etfCounter}">Rendite p.a.</label>
                            <div class="input-wrapper">
                                <input type="number" id="etfExpectedReturn${this.etfCounter}" step="0.1" min="0" value="7" required>
                                <span class="unit">%</span>
                            </div>
                        </div>
                        <div class="input-group compact">
                            <label for="etfDynamicIncrease${this.etfCounter}">Dynamik</label>
                            <div class="input-wrapper">
                                <input type="number" id="etfDynamicIncrease${this.etfCounter}" step="0.1" min="0" max="10" value="3" required>
                                <span class="unit">%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <button class="btn-delete" onclick="calculator.removeETF(${this.etfCounter})">ETF entfernen</button>
            </div>
        `;
        document.getElementById('etfList').insertAdjacentHTML('beforeend', etfHtml);

        // Event-Listener für alle Input-Felder des neuen ETFs hinzufügen
        const newETF = document.getElementById(`etf${this.etfCounter}`);
        newETF.querySelectorAll('input').forEach(input => {
            input.addEventListener('change', () => this.updateCalculations());
        });
        
        // Berechnungen aktualisieren
        this.updateCalculations();
    }

    removeProduct(productId) {
        const element = document.getElementById(`product${productId}`);
        if (element) {
            element.remove();
            this.updateCalculations();
        }
    }

    removeETF(etfId) {
        const element = document.getElementById(`etf${etfId}`);
        if (element) {
            element.remove();
            this.updateCalculations();
        }
    }

    getProducts() {
        const products = [];
        document.querySelectorAll('.product-item').forEach(item => {
            const id = item.id.replace('product', '');
            const nameInput = document.getElementById(`productName${id}`);
            const useDetailedCostsInput = document.getElementById(`useDetailedCosts${id}`);
            const effectiveCostsInput = document.getElementById(`effectiveCosts${id}`);
            const terInput = document.getElementById(`ter${id}`);
            const initialCostsInput = document.getElementById(`initialCosts${id}`);
            const adminFeesInput = document.getElementById(`adminFees${id}`);
            const expectedReturnInput = document.getElementById(`expectedReturn${id}`);
            const dynamicIncreaseInput = document.getElementById(`dynamicIncrease${id}`);
            
            // Neue Felder für Überschussbeteiligung
            const useSurplusParticipationInput = document.getElementById(`useSurplusParticipation${id}`);
            const guaranteedReturnInput = document.getElementById(`guaranteedReturn${id}`);
            const surplusReturnInput = document.getElementById(`surplusReturn${id}`);
            const applyCostsToSurplusOnlyInput = document.getElementById(`applyCostsToSurplusOnly${id}`);

            if (nameInput && expectedReturnInput && dynamicIncreaseInput) {
                const product = new PensionProduct(
                    nameInput.value || `Produkt ${id}`,
                    parseFloat(expectedReturnInput.value) || 0,
                    parseFloat(dynamicIncreaseInput.value) || 0,
                    !useDetailedCostsInput?.checked, // Invertiert: Wenn nicht detailliert, dann Effektivkosten
                    parseFloat(effectiveCostsInput?.value) || 0,
                    parseFloat(terInput?.value) || 0,
                    parseFloat(initialCostsInput?.value) || 0,
                    parseFloat(adminFeesInput?.value) || 0,
                    parseFloat(guaranteedReturnInput?.value) || 0,
                    parseFloat(surplusReturnInput?.value) || 0,
                    applyCostsToSurplusOnlyInput?.checked || false
                );
                
                // Setze Überschussbeteiligung-Modus
                product.useSurplusParticipation = useSurplusParticipationInput?.checked || false;
                products.push(product);
            }
        });
        return products;
    }

    getETFs() {
        const etfs = [];
        document.querySelectorAll('.etf-item').forEach(item => {
            const id = item.id.replace('etf', '');
            const nameInput = document.getElementById(`taxInvestmentName${id}`);
            const terInput = document.getElementById(`etfTER${id}`);
            const orderFeesInput = document.getElementById(`etfOrderFees${id}`);
            const expectedReturnInput = document.getElementById(`etfExpectedReturn${id}`);
            const dynamicIncreaseInput = document.getElementById(`etfDynamicIncrease${id}`);

            if (nameInput && terInput && orderFeesInput && expectedReturnInput && dynamicIncreaseInput) {
                const etf = new ETFProduct(
                    nameInput.value || `ETF ${id}`,
                    parseFloat(terInput.value) || 0,
                    parseFloat(orderFeesInput.value) || 0,
                    parseFloat(expectedReturnInput.value) || 0,
                    parseFloat(dynamicIncreaseInput.value) || 0
                );
                etfs.push(etf);
            }
        });
        return etfs;
    }

    calculateWealth(monthlyContribution, years, product) {
        // Jahresbeitrag (P)
        const yearlyContribution = monthlyContribution * 12;
        
        // Rendite (r) - verwende die neue getEffectiveReturn Methode
        const r = product.getEffectiveReturn() / 100;
        
        // Dynamik (g)
        const g = product.dynamicIncrease / 100;
        
        // Anzahl Jahre (n)
        const n = years;
        
        let wealth;
        
        // Überprüfe, ob Dynamik verwendet wird
        if (Math.abs(g) < 0.0001) {
            // Keine Dynamik: Verwende einfache Rentenformel
            wealth = yearlyContribution * ((Math.pow(1 + r, n) - 1) / r);
        } else if (Math.abs(r - g) < 0.0001) {
            // Spezialfall: Rendite ≈ Dynamik
            wealth = yearlyContribution * n * Math.pow(1 + r, n);
        } else {
            // Standard-Formel mit Dynamik
            wealth = yearlyContribution * (Math.pow(1 + r, n) - Math.pow(1 + g, n)) / (r - g);
        }
        
        // Kosten abziehen je nach Modus
        let finalWealth;
        if (product.useEffectiveCosts || product.useSurplusParticipation) {
            // Bei Effektivkosten oder Überschussbeteiligung: Kosten wurden bereits von der Rendite abgezogen
            finalWealth = wealth;
        } else {
            // Bei Detailkosten: Abschlusskosten abziehen (diese werden nur einmal am Anfang erhoben)
            finalWealth = wealth * (1 - product.initialCosts / 100);
        }
            
        return Math.round(finalWealth);
    }

    calculateETFWealth(monthlyContribution, years, etf) {
        // Jahresbeitrag (P)
        const yearlyContribution = monthlyContribution * 12;
        
        // Rendite (r) - nach TER
        const r = (etf.expectedReturn - etf.ter) / 100;
        
        // Dynamik (g)
        const g = etf.dynamicIncrease / 100;
        
        // Anzahl Jahre (n)
        const n = years;
        
        // Spezialfall prüfen: wenn r ≈ g
        if (Math.abs(r - g) < 0.0001) {
            // Spezialfall-Formel für r ≈ g: FV = P * n * (1+r)^n
            const wealth = yearlyContribution * n * Math.pow(1 + r, n);
            
            // Ordergebühren abziehen
            return wealth * (1 - etf.orderFees / 100);
        }
        
        // Standard-Formel: FV = P * ((1+r)^n - (1+g)^n) / (r-g)
        const wealth = yearlyContribution * (Math.pow(1 + r, n) - Math.pow(1 + g, n)) / (r - g);
        
        // Ordergebühren abziehen
        return Math.round(wealth * (1 - etf.orderFees / 100));
    }

    calculateTaxInvestmentWealth(monthlyContribution, years, product) {
        // Lokale Kopie der Produkteigenschaften erstellen
        const productName = product?.name || 'Unbekannt';
        const productDynamicIncrease = product?.dynamicIncrease || 0;
        
        const taxRate = parseFloat(document.getElementById('taxRate').value) / 100;
        const taxInvestmentTER = parseFloat(document.getElementById('taxInvestmentTER').value) / 100;
        const taxInvestmentOrderFees = parseFloat(document.getElementById('taxInvestmentOrderFees').value) / 100;
        const taxInvestmentReturn = parseFloat(document.getElementById('taxInvestmentReturn').value) / 100;
        
        // Sicherstellen, dass wir die produktspezifische Dynamik verwenden
        const dynamicIncrease = productDynamicIncrease / 100;
        
        // KORRIGIERTE monatliche Rendite
        const monthlyReturnFactor = 1 + (taxInvestmentReturn - taxInvestmentTER) / 12;
        
        let wealth = 0;
        let currentYearlyContribution = monthlyContribution * 12;
        
        for (let year = 0; year < years; year++) {
            // Steuerrückerstattung für das aktuelle Jahr berechnen
            const taxRefund = currentYearlyContribution * taxRate;
            
            // Einmalinvestition abzüglich Ordergebühren
            const netInvestment = taxRefund * (1 - taxInvestmentOrderFees);
            
            // Zum Vermögen hinzufügen
            wealth += netInvestment;
            
            // Verzinsung für den Rest des Jahres (alle 12 Monate)
            for (let month = 0; month < 12; month++) {
                wealth *= monthlyReturnFactor;
            }
            
            // Dynamische Erhöhung des Jahresbeitrags für das nächste Jahr
            if (dynamicIncrease > 0) {
                currentYearlyContribution *= (1 + dynamicIncrease);
            }
        }
        
        return Math.round(wealth);
    }

    updateTaxCalculations() {
        const monthlyContribution = parseFloat(document.getElementById('monthlyContribution').value) || 0;
        const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;
        const yearlyContribution = monthlyContribution * 12;
        
        document.getElementById('yearlyContribution').textContent = 
            yearlyContribution.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        
        const deductibleAmount = yearlyContribution;
        document.getElementById('deductibleAmount').textContent = 
            deductibleAmount.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        
        const taxSavings = deductibleAmount * (taxRate / 100);
        document.getElementById('taxSavings').textContent = 
            taxSavings.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        
        return taxSavings;
    }

    applyETFPreset(etfId) {
        const presetValue = document.getElementById(`etfPreset${etfId}`).value;
        if (!presetValue || presetValue === 'custom') return;

        const preset = this.etfPresets[presetValue];
        if (!preset) return;

        // Felder mit Preset-Werten befüllen
        document.getElementById(`taxInvestmentName${etfId}`).value = preset.name;
        document.getElementById(`etfTER${etfId}`).value = preset.ter;
        document.getElementById(`etfOrderFees${etfId}`).value = preset.orderFees;
        document.getElementById(`etfExpectedReturn${etfId}`).value = preset.expectedReturn;

        // Berechnungen aktualisieren
        this.updateCalculations();
    }

    applyTaxInvestmentPreset() {
        const presetValue = document.getElementById('taxInvestmentPreset').value;
        if (!presetValue || presetValue === 'custom') return;

        const preset = this.etfPresets[presetValue];
        if (!preset) return;

        // Felder mit Preset-Werten befüllen
        document.getElementById('taxInvestmentName').value = preset.name;
        document.getElementById('taxInvestmentTER').value = preset.ter;
        document.getElementById('taxInvestmentOrderFees').value = preset.orderFees;
        document.getElementById('taxInvestmentReturn').value = preset.expectedReturn;

        // Berechnungen aktualisieren
        this.updateCalculations();
    }

    initializeEventListeners() {
        document.addEventListener('DOMContentLoaded', () => {
            // Button-Event-Listener
            document.getElementById('addProduct').addEventListener('click', () => this.addProduct());
            document.getElementById('addETF').addEventListener('click', () => this.addETF());

            // Event listeners für persönliche Daten
            document.getElementById('currentAge').addEventListener('change', () => this.updateCalculations());
            document.getElementById('retirementAge').addEventListener('change', () => this.updateCalculations());
            document.getElementById('monthlyContribution').addEventListener('change', () => this.updateCalculations());
            document.getElementById('taxRate').addEventListener('change', () => this.updateCalculations());

            // Event listeners für Steuerinvestment-Parameter
            document.getElementById('taxInvestmentTER').addEventListener('change', () => this.updateCalculations());
            document.getElementById('taxInvestmentOrderFees').addEventListener('change', () => this.updateCalculations());
            document.getElementById('taxInvestmentReturn').addEventListener('change', () => this.updateCalculations());

            // Event listeners für das Standard-ETF
            const etf1Inputs = document.querySelectorAll('#etf1 input');
            etf1Inputs.forEach(input => {
                input.addEventListener('change', () => this.updateCalculations());
            });

            // Initiale Berechnung
            this.updateCalculations();
        });
    }

    updateCalculations() {
        const currentAge = parseInt(document.getElementById('currentAge').value);
        const retirementAge = parseInt(document.getElementById('retirementAge').value);
        const monthlyContribution = parseFloat(document.getElementById('monthlyContribution').value);

        if (!currentAge || !retirementAge || !monthlyContribution) return;

        this.updateTaxCalculations();

        const years = retirementAge - currentAge;
        const products = this.getProducts();
        const etfs = this.getETFs();

        pensionChart.updateChart(
            currentAge, 
            retirementAge, 
            monthlyContribution, 
            products,
            etfs
        );
    }
}

const calculator = new PensionCalculator();

// Verwende CommonJS-Format für den Export
module.exports = { PensionCalculator, PensionProduct, ETFProduct };

// ODER wenn du ES-Module verwendest, stelle sicher, dass Babel richtig konfiguriert ist:
// export { PensionCalculator, PensionProduct, ETFProduct };