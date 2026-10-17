/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Dashboard Controller (Stat Cards, Charts, Recent Adoptions, Quick Actions)
 */

import { DataService } from '../data-service.js';
import { Charts } from '../ui/charts.js';
import { AnimalsModule } from './animals.js';
import { AdoptersModule } from './adopters.js';
import { AdoptionsModule } from './adoptions.js';

class DashboardController {
  constructor() {
    this.root = document.body.getAttribute('data-root') || './';
  }

  async init() {
    await this.render();
  }

  async render() {
    const stats = DataService.getDashboardStats();
    this._renderStats(stats);
    await this._renderCharts();
    await this._renderRecentAdoptions();
    await this._renderFeaturedAnimals();
    this._renderActivityFeed();
    this._bindQuickActions();
  }

  _renderStats(stats) {
    const target = document.getElementById('dashboard-stats-container');
    if (!target) return;

    target.innerHTML = `
      <div class="stat-card">
        <div class="stat-content">
          <span class="stat-label">Total Rescued Animals</span>
          <span class="stat-value" id="stat-total-animals">${stats.totalAnimals}</span>
          <span class="stat-subtext"><i class="fa-solid fa-arrow-trend-up text-success"></i> Across 5 species</span>
        </div>
        <div class="stat-icon stat-icon-green">
          <i class="fa-solid fa-paw"></i>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-content">
          <span class="stat-label">Available for Adoption</span>
          <span class="stat-value" id="stat-avail-animals">${stats.availableAnimals}</span>
          <span class="stat-subtext"><i class="fa-solid fa-heart text-success"></i> Ready for forever homes</span>
        </div>
        <div class="stat-icon stat-icon-teal">
          <i class="fa-solid fa-shield-cat"></i>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-content">
          <span class="stat-label">Pending Applications</span>
          <span class="stat-value" id="stat-pending-adoptions">${stats.pendingAdoptions}</span>
          <span class="stat-subtext text-warning"><i class="fa-solid fa-clock"></i> Requires screening</span>
        </div>
        <div class="stat-icon stat-icon-amber">
          <i class="fa-solid fa-clipboard-question"></i>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-content">
          <span class="stat-label">Registered Adopters</span>
          <span class="stat-value" id="stat-total-adopters">${stats.totalAdopters}</span>
          <span class="stat-subtext"><i class="fa-solid fa-user-check text-success"></i> Verified profiles</span>
        </div>
        <div class="stat-icon stat-icon-blue">
          <i class="fa-solid fa-users"></i>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-content">
          <span class="stat-label">Total Donations</span>
          <span class="stat-value" id="stat-total-donations">${DataService.formatCurrency(stats.totalDonations)}</span>
          <span class="stat-subtext"><i class="fa-solid fa-indian-rupee-sign text-success"></i> Community support</span>
        </div>
        <div class="stat-icon stat-icon-green">
          <i class="fa-solid fa-hand-holding-dollar"></i>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-content">
          <span class="stat-label">Staff On Leave</span>
          <span class="stat-value" id="stat-staff-leave">${stats.staffOnLeave}</span>
          <span class="stat-subtext text-muted"><i class="fa-solid fa-user-clock"></i> Scheduled coverage</span>
        </div>
        <div class="stat-icon stat-icon-amber">
          <i class="fa-solid fa-user-clock"></i>
        </div>
      </div>
    `;
  }

  async _renderCharts() {
    const animals = await DataService.getAll('animals');
    const adoptions = await DataService.getAll('adoptions');

    // Adoption line chart canvas
    const lineCanvas = document.getElementById('adoptions-trend-chart');
    if (lineCanvas) {
      Charts.renderAdoptionsChart(lineCanvas, [4, 6, 8, 5, 9, 12, 10, 14, 11, 15, 18, 16]);
    }

    // Availability breakdown canvas
    const doughnutCanvas = document.getElementById('animals-breakdown-chart');
    if (doughnutCanvas) {
      const counts = {
        available: animals.filter(a => a.adoption_status === 'Available').length,
        pending: animals.filter(a => a.adoption_status === 'Pending').length,
        adopted: animals.filter(a => a.adoption_status === 'Adopted').length,
        inFoster: animals.filter(a => a.adoption_status === 'In Foster').length,
        treatment: animals.filter(a => a.adoption_status === 'Under Treatment').length
      };
      Charts.renderAvailabilityChart(doughnutCanvas, counts);
    }
  }

  async _renderRecentAdoptions() {
    const target = document.getElementById('recent-adoptions-table-body');
    if (!target) return;

    const adoptions = await DataService.getAll('adoptions');
    const recent = adoptions.slice(0, 5);

    target.innerHTML = recent.map(item => {
      const animalName = DataService.resolveForeignKey('animals', item.animal_id);
      const adopterName = DataService.resolveForeignKey('adopters', item.adopter_id);
      const statusLower = String(item.status).toLowerCase();

      return `
        <tr>
          <td><strong>#${item.adoption_id}</strong></td>
          <td><span style="font-weight: 500;">${this._escapeHTML(animalName)}</span></td>
          <td>${this._escapeHTML(adopterName)}</td>
          <td>${this._escapeHTML(item.application_date)}</td>
          <td>
            <span class="badge badge-${statusLower}">
              <span class="badge-dot"></span>${this._escapeHTML(item.status)}
            </span>
          </td>
        </tr>
      `;
    }).join('');
  }

  async _renderFeaturedAnimals() {
    const target = document.getElementById('featured-animals-container');
    if (!target) return;

    const animals = await DataService.getAll('animals');
    const featured = animals.filter(a => a.adoption_status === 'Available').slice(0, 4);

    target.innerHTML = featured.map(animal => `
      <div class="featured-animal-mini">
        <img src="${this._escapeHTML(animal.photo_url || this.root + 'assets/images/animal-placeholder.svg')}" 
             alt="${this._escapeHTML(animal.name)}" 
             onerror="this.src='${this.root}assets/images/animal-placeholder.svg';" />
        <div class="info">
          <span class="name">${this._escapeHTML(animal.name)}</span>
          <span class="meta">${this._escapeHTML(animal.breed)} &bull; ${animal.age}y</span>
        </div>
      </div>
    `).join('');
  }

  _renderActivityFeed() {
    const target = document.getElementById('dashboard-activity-feed');
    if (!target) return;

    const activities = [
      {
        icon: 'fa-shield-heart',
        title: 'New Animal Admitted: Coco (Cocker Spaniel)',
        time: '2 hours ago &bull; Rescued in Calangute',
        alert: false
      },
      {
        icon: 'fa-clipboard-check',
        title: 'Adoption Approved: Milo (Domestic Shorthair)',
        time: '5 hours ago &bull; Adopter: Ananya D\'Souza',
        alert: false
      },
      {
        icon: 'fa-triangle-exclamation',
        title: 'Foster Return Overdue: Ginger (Cat)',
        time: 'Yesterday &bull; Contacted Caregiver Nikhil',
        alert: true
      },
      {
        icon: 'fa-hand-holding-dollar',
        title: 'Donation Received: ₹15,000 for Medical Fund',
        time: 'Yesterday &bull; Donor: Sanjay Tendulkar',
        alert: false
      },
      {
        icon: 'fa-notes-medical',
        title: 'Gauri (Cattle) Hoof Treatment Administered',
        time: '2 days ago &bull; Dr. Ramesh Kulkarni',
        alert: false
      }
    ];

    target.innerHTML = activities.map(act => `
      <div class="activity-item">
        <div class="activity-icon-wrap ${act.alert ? 'alert' : ''}">
          <i class="fa-solid ${act.icon}"></i>
        </div>
        <div class="activity-details">
          <span class="activity-title">${act.title}</span>
          <span class="activity-time">${act.time}</span>
        </div>
      </div>
    `).join('');
  }

  _bindQuickActions() {
    const addAnimalBtn = document.getElementById('quick-add-animal-btn');
    const registerAdopterBtn = document.getElementById('quick-register-adopter-btn');
    const newAdoptionBtn = document.getElementById('quick-new-adoption-btn');

    if (addAnimalBtn) {
      addAnimalBtn.addEventListener('click', () => {
        AnimalsModule.openCreateModal();
      });
    }

    if (registerAdopterBtn) {
      registerAdopterBtn.addEventListener('click', () => {
        AdoptersModule.openCreateModal();
      });
    }

    if (newAdoptionBtn) {
      newAdoptionBtn.addEventListener('click', () => {
        AdoptionsModule.openCreateModal();
      });
    }
  }

  _escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

export const Dashboard = new DashboardController();
