/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Chart.js Integration & Theme-Aware Chart Helpers
 */

class ChartManager {
  constructor() {
    this._instances = new Map();
  }

  /**
   * Helper to determine current theme colors
   */
  getThemeColors() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      isDark,
      textColor: isDark ? '#94a3b8' : '#64748b',
      gridColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
      tooltipBg: isDark ? '#1e293b' : '#0f172a',
      tooltipText: '#ffffff',
      primaryLine: '#2d6a4f',
      primaryFill: isDark ? 'rgba(82, 183, 136, 0.15)' : 'rgba(45, 106, 79, 0.12)',
      doughnutColors: [
        '#2d6a4f', // Available (Green)
        '#f59e0b', // Pending (Amber)
        '#0d9488', // Adopted (Teal)
        '#8b5cf6', // In Foster (Purple)
        '#ef4444'  // Under Treatment (Red)
      ]
    };
  }

  /**
   * Render or update 12-Month Adoption Trends Line Chart
   * @param {HTMLCanvasElement} canvas 
   * @param {number[]} monthlyData 12 data points
   */
  renderAdoptionsChart(canvas, monthlyData = [4, 6, 8, 5, 9, 12, 10, 14, 11, 15, 18, 16]) {
    if (!canvas || typeof Chart === 'undefined') return;

    if (this._instances.has(canvas)) {
      this._instances.get(canvas).destroy();
    }

    const t = this.getThemeColors();
    const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];

    const ctx = canvas.getContext('2d');
    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: months,
        datasets: [{
          label: 'Completed Adoptions',
          data: monthlyData,
          borderColor: t.isDark ? '#52b788' : '#2d6a4f',
          backgroundColor: t.primaryFill,
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointBackgroundColor: t.isDark ? '#52b788' : '#2d6a4f',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: t.tooltipBg,
            titleColor: t.tooltipText,
            bodyColor: t.tooltipText,
            padding: 10,
            cornerRadius: 8,
            displayColors: false
          }
        },
        scales: {
          x: {
            grid: {
              color: t.gridColor,
              drawBorder: false
            },
            ticks: {
              color: t.textColor,
              font: { family: 'Roboto', size: 12 }
            }
          },
          y: {
            beginAtZero: true,
            suggestedMax: 20,
            grid: {
              color: t.gridColor,
              drawBorder: false
            },
            ticks: {
              color: t.textColor,
              font: { family: 'Roboto', size: 12 },
              stepSize: 5
            }
          }
        }
      }
    });

    this._instances.set(canvas, chart);
    return chart;
  }

  /**
   * Render or update Animal Availability Doughnut Chart
   * @param {HTMLCanvasElement} canvas 
   * @param {Object} counts 
   */
  renderAvailabilityChart(canvas, counts = { available: 8, pending: 2, adopted: 2, inFoster: 2, treatment: 1 }) {
    if (!canvas || typeof Chart === 'undefined') return;

    if (this._instances.has(canvas)) {
      this._instances.get(canvas).destroy();
    }

    const t = this.getThemeColors();
    const ctx = canvas.getContext('2d');

    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Available', 'Pending', 'Adopted', 'In Foster', 'Under Treatment'],
        datasets: [{
          data: [
            counts.available || 0,
            counts.pending || 0,
            counts.adopted || 0,
            counts.inFoster || 0,
            counts.treatment || 0
          ],
          backgroundColor: t.doughnutColors,
          borderWidth: 2,
          borderColor: t.isDark ? '#141c26' : '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: t.textColor,
              font: { family: 'Roboto', size: 12 },
              padding: 14,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            backgroundColor: t.tooltipBg,
            titleColor: t.tooltipText,
            bodyColor: t.tooltipText,
            padding: 10,
            cornerRadius: 8
          }
        }
      }
    });

    this._instances.set(canvas, chart);
    return chart;
  }

  /**
   * Refresh all active charts when theme changes
   */
  updateAllCharts() {
    this._instances.forEach((chart, canvas) => {
      const t = this.getThemeColors();
      if (chart.config.type === 'line') {
        chart.data.datasets[0].borderColor = t.isDark ? '#52b788' : '#2d6a4f';
        chart.data.datasets[0].backgroundColor = t.primaryFill;
        chart.options.scales.x.grid.color = t.gridColor;
        chart.options.scales.x.ticks.color = t.textColor;
        chart.options.scales.y.grid.color = t.gridColor;
        chart.options.scales.y.ticks.color = t.textColor;
        chart.options.plugins.tooltip.backgroundColor = t.tooltipBg;
      } else if (chart.config.type === 'doughnut') {
        chart.data.datasets[0].borderColor = t.isDark ? '#141c26' : '#ffffff';
        chart.options.plugins.legend.labels.color = t.textColor;
        chart.options.plugins.tooltip.backgroundColor = t.tooltipBg;
      }
      chart.update();
    });
  }
}

export const Charts = new ChartManager();
