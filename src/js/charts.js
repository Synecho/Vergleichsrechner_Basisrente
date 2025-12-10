class PensionChart {
    constructor() {
        this.wealthChart = null;
        this.etfChart = null;
        this.basisrentenChart = null;
        this.colorMap = new Map(); // Store colors for consistency
        this.initializeCharts();
    }

    initializeCharts() {
        // Initialize wealth line chart (unverändert)
        const wealthCtx = document.getElementById('wealthChart').getContext('2d');
        this.wealthChart = new Chart(wealthCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: []
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 2,
                plugins: {
                    title: {
                        display: true,
                        text: 'Vermögensentwicklung über Zeit',
                        font: {
                            size: 16,
                            weight: 'bold'
                        },
                        padding: {
                            top: 10,
                            bottom: 30
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const value = context.raw;
                                return `${context.dataset.label}: ${value.toLocaleString('de-DE', {
                                    style: 'currency',
                                    currency: 'EUR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                })}`;
                            }
                        }
                    },
                    legend: {
                        position: 'bottom',
                        align: 'start',
                        labels: {
                            boxWidth: 12,
                            padding: 20
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Vermögen (€)',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        },
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString('de-DE', {
                                    style: 'currency',
                                    currency: 'EUR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                });
                            },
                            font: {
                                size: 12
                            }
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Alter',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        },
                        ticks: {
                            font: {
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    
        // HTML muss zwei Canvas-Elemente haben: 'etfChart' und 'basisrentenChart'
        const etfCtx = document.getElementById('etfChart').getContext('2d');
        this.etfChart = new Chart(etfCtx, {
            type: 'bar',
            data: {
                labels: ['ETF Vermögen'],
                datasets: []
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 1.5,
                plugins: {
                    title: {
                        display: true,
                        text: 'ETF-Vermögen bei Renteneintritt',
                        font: {
                            size: 16,
                            weight: 'bold'
                        },
                        padding: {
                            top: 10,
                            bottom: 30
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const value = context.raw;
                                return `${context.dataset.label}: ${value.toLocaleString('de-DE', {
                                    style: 'currency',
                                    currency: 'EUR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                })}`;
                            }
                        }
                    },
                    legend: {
                        position: 'bottom',
                        align: 'start',
                        labels: {
                            boxWidth: 12,
                            padding: 20
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Vermögen (€)',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        },
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString('de-DE', {
                                    style: 'currency',
                                    currency: 'EUR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                });
                            },
                            font: {
                                size: 12
                            }
                        }
                    }
                }
            }
        });

        const basisrentenCtx = document.getElementById('basisrentenChart').getContext('2d');
        // Update der Chart-Konfiguration
        this.basisrentenChart = new Chart(basisrentenCtx, {
            type: 'bar',
            data: {
                // Anpassung der Labels für bessere Lesbarkeit
                labels: ['Vermögen bei Renteneintritt'],
                datasets: []
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 1.5,
                plugins: {
                    title: {
                        display: true,
                        text: 'Basisrenten-Vermögen bei Renteneintritt',
                        font: {
                            size: 16,
                            weight: 'bold'
                        },
                        padding: {
                            top: 10,
                            bottom: 30
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const value = context.raw;
                                return `${context.dataset.label}: ${value.toLocaleString('de-DE', {
                                    style: 'currency',
                                    currency: 'EUR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                })}`;
                            }
                        }
                    },
                    legend: {
                        position: 'bottom',
                        align: 'start',
                        labels: {
                            boxWidth: 12,
                            padding: 20
                        }
                    }
                },
                scales: {
                    y: {
                        stacked: true, // Hier gestapelt
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Vermögen (€)',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        },
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString('de-DE', {
                                    style: 'currency',
                                    currency: 'EUR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                });
                            },
                            font: {
                                size: 12
                            }
                        }
                    },
                    x: {
                        stacked: true, // Hier gestapelt
                        // Zusätzlich: Labels für bessere Lesbarkeit
                        ticks: {
                            font: {
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    }

    updateChart(currentAge, retirementAge, monthlyContribution, products, etfs) {
        const ages = Array.from(
            {length: retirementAge - currentAge + 1}, 
            (_, i) => currentAge + i
        );

        const lineDatasets = [];
        const etfDatasets = [];
        // WICHTIG: Diese Arrays KOMPLETT ZURÜCKSETZEN, damit keine alten Werte bleiben
        const basisrentenValues = []; 
        const taxValues = [];
        const finalYear = retirementAge - currentAge;
        let maxValue = 0;
        
        const taxInvestmentName = document.getElementById('taxInvestmentName').value || 'Steuerinvestition';

        // ETF lines and bars
        etfs.forEach(etf => {
            // Get or generate color for this ETF
            if (!this.colorMap.has(etf.name)) {
                this.colorMap.set(etf.name, this.getRandomColor());
            }
            const color = this.colorMap.get(etf.name);

            // Line chart data
            lineDatasets.push({
                label: etf.name + ' Direkt',
                data: ages.map(age => {
                    const investmentYears = age - currentAge;
                    return calculator.calculateETFWealth(monthlyContribution, investmentYears, etf);
                }),
                borderColor: color,
                backgroundColor: color,
                fill: false
            });

            // ETF Bar chart data
            const etfWealth = calculator.calculateETFWealth(monthlyContribution, finalYear, etf);
            maxValue = Math.max(maxValue, etfWealth);
            
            etfDatasets.push({
                label: etf.name,
                data: [etfWealth],
                backgroundColor: color
            });
        });

        // Arrays für die Basisrenten-Balken vorbereiten
        const productNames = products.map(p => p.name);

        // Product lines and bars - NUR EIN DURCHLAUF
        products.forEach((product, index) => {
            // Get or generate color for this product
            if (!this.colorMap.has(product.name)) {
                this.colorMap.set(product.name, this.getRandomColor());
            }
            const color = this.colorMap.get(product.name);
            const lightColor = this.adjustColor(color, 0.7);

            // Produkt-Vermögen für den Balken berechnen
            const productWealth = calculator.calculateWealth(monthlyContribution, finalYear, product);
            const taxWealth = calculator.calculateTaxInvestmentWealth(monthlyContribution, finalYear, product);
            
            // Werte für die Balken speichern - GENAU EINMAL pro Produkt
            basisrentenValues.push(productWealth);
            taxValues.push(taxWealth);
            
            // Für die Skalierung
            maxValue = Math.max(maxValue, productWealth + taxWealth);

            // Base product line
            lineDatasets.push({
                label: `${product.name} ${product.useEffectiveCosts ? '(Effektivkosten)' : '(Detailkosten)'}`,
                data: ages.map(age => {
                    const investmentYears = age - currentAge;
                    return calculator.calculateWealth(monthlyContribution, investmentYears, product);
                }),
                borderColor: color,
                backgroundColor: color,
                fill: false
            });

            // Product + tax investment line
            lineDatasets.push({
                label: `${product.name} + ${taxInvestmentName}`,
                data: ages.map(age => {
                    const investmentYears = age - currentAge;
                    const productWealth = calculator.calculateWealth(monthlyContribution, investmentYears, product);
                    const taxWealth = calculator.calculateTaxInvestmentWealth(monthlyContribution, investmentYears, product);
                    return productWealth + taxWealth;
                }),
                borderColor: lightColor,
                backgroundColor: lightColor,
                borderDash: [5, 5],
                fill: false
            });
        });

        // Synchronisiere die y-Achsen beider Charts
        const maxScale = maxValue * 1.2; // 20% Puffer nach oben
        
        // Update Line Chart (ETFs und Basisrenten)
        this.wealthChart.data.labels = ages;
        this.wealthChart.data.datasets = lineDatasets;
        this.wealthChart.options.scales.y.max = maxScale;
        this.wealthChart.update();

        // Update ETF Bar Chart
        this.etfChart.data.datasets = etfDatasets;
        this.etfChart.options.scales.y.max = maxScale;
        this.etfChart.update();

        // Update Basisrenten Bar Chart mit separaten Stacks pro Produkt
        // Bereite ein Array für die Datasets vor
        const datasets = [];

        // Für jedes Produkt einen eigenen Dataset-Eintrag erstellen
        products.forEach((product, index) => {
            // HIER PRÜFEN, ob die Indizes innerhalb des gültigen Bereichs liegen
            // Dataset für die Basisrente
            datasets.push({
                label: `${product.name}`,
                data: [basisrentenValues[index]], 
                backgroundColor: this.colorMap.get(product.name),
                stack: `stack-${index}` 
            });
            
            // Dataset für die Steuerinvestition dieses Produkts
            datasets.push({
                label: `${taxInvestmentName} (${product.name})`,
                data: [taxValues[index]], 
                backgroundColor: this.adjustColor(this.colorMap.get(product.name), 0.7),
                stack: `stack-${index}` 
            });
        });

        // Labels für die X-Achse - nur ein Label für "Vermögen bei Renteneintritt"
        this.basisrentenChart.data.labels = ["Vermögen bei Renteneintritt"];
        this.basisrentenChart.data.datasets = datasets;
        this.basisrentenChart.options.scales.y.max = maxScale;
        this.basisrentenChart.update();

        // Update Comparison Table
        this.updateComparisonTable(currentAge, retirementAge, monthlyContribution, products, etfs);
    }

    updateComparisonTable(currentAge, retirementAge, monthlyContribution, products, etfs) {
        const years = retirementAge - currentAge;
        const tableBody = document.getElementById('comparisonTableBody');
        tableBody.innerHTML = '';

        // Sammle alle Anlagemöglichkeiten mit ihren Endvermögen
        const investments = [];

        // ETFs hinzufügen
        etfs.forEach(etf => {
            const wealth = calculator.calculateETFWealth(monthlyContribution, years, etf);
            investments.push({
                name: etf.name,
                type: 'ETF',
                wealth: wealth,
                annualReturn: etf.expectedReturn - etf.ter
            });
        });

        // Basisrenten-Produkte hinzufügen
        products.forEach(product => {
            const productWealth = calculator.calculateWealth(monthlyContribution, years, product);
            const taxWealth = calculator.calculateTaxInvestmentWealth(monthlyContribution, years, product);
            const totalWealth = productWealth + taxWealth;
            
            investments.push({
                name: `${product.name} (inkl. Steuerinvestition)`,
                type: 'Basisrente',
                wealth: totalWealth,
                annualReturn: product.getEffectiveReturn()
            });
        });

        // Sortiere nach Vermögen (höchstes zuerst)
        investments.sort((a, b) => b.wealth - a.wealth);

        // Finde beste Option (höchstes Vermögen)
        const bestWealth = investments.length > 0 ? investments[0].wealth : 0;

        // Erstelle Tabellenzeilen
        investments.forEach((investment, index) => {
            const row = document.createElement('tr');
            
            // Markiere beste und schlechteste Option
            if (index === 0) {
                row.classList.add('best-option');
            } else if (index === investments.length - 1) {
                row.classList.add('worst-option');
            }

            // Name
            const nameCell = document.createElement('td');
            nameCell.textContent = investment.name;
            row.appendChild(nameCell);

            // Endvermögen
            const wealthCell = document.createElement('td');
            wealthCell.className = 'wealth-amount';
            wealthCell.textContent = investment.wealth.toLocaleString('de-DE', {
                style: 'currency',
                currency: 'EUR',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            });
            row.appendChild(wealthCell);

            // Differenz zur besten Option
            const differenceCell = document.createElement('td');
            const difference = investment.wealth - bestWealth;
            
            if (difference === 0) {
                differenceCell.textContent = 'Beste Option';
                differenceCell.className = 'difference-neutral';
            } else {
                const percentage = ((difference / bestWealth) * 100);
                differenceCell.textContent = `${difference.toLocaleString('de-DE', {
                    style: 'currency',
                    currency: 'EUR',
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                })} (${percentage.toFixed(1)}%)`;
                differenceCell.className = difference > 0 ? 'difference-positive' : 'difference-negative';
            }
            row.appendChild(differenceCell);

            tableBody.appendChild(row);
        });
    }

    getRandomColor() {
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    }

    adjustColor(hex, opacity) {
        let r = parseInt(hex.slice(1, 3), 16);
        let g = parseInt(hex.slice(3, 5), 16);
        let b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }
}

const pensionChart = new PensionChart();