/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Volunteers Module Controller (Standard Script, Zero CORS)
 */

(function(window) {
  'use strict';

  const PAWS = window.PAWS || {};

  PAWS.VolunteersConfig = {
    moduleKey: 'volunteers',
    title: 'Volunteer',
    titlePlural: 'Volunteers',
    primaryKey: 'volunteer_id',
    searchFields: ['name', 'assigned_responsibility', 'phone', 'email', 'availability'],
    viewModes: ['table', 'cards'],
    defaultView: 'table',
    columns: [
      { key: 'volunteer_id', label: 'Vol ID', sortable: true, render: (val) => `#${val}` },
      { key: 'name', label: 'Volunteer Name', sortable: true },
      { key: 'assigned_responsibility', label: 'Assigned Responsibility', sortable: true },
      { key: 'availability', label: 'Weekly Availability', sortable: false },
      { key: 'phone', label: 'Phone', sortable: false },
      { key: 'email', label: 'Email', sortable: false },
      { 
        key: 'status', 
        label: 'Engagement', 
        badgeType: 'status', 
        sortable: true 
      },
      { key: 'joining_date', label: 'Joined', sortable: true }
    ],
    fields: [
      { name: 'name', label: 'Volunteer Full Name', type: 'text', required: true, placeholder: 'e.g. Tanisha Salgaonkar' },
      { 
        name: 'assigned_responsibility', 
        label: 'Core Responsibility', 
        type: 'select', 
        required: true,
        options: [
          'Dog Walking & Socialisation',
          'Social Media & Pet Photography',
          'Adoption Drive Event Support',
          'Rescue Ambulance Volunteer',
          'Kitten & Puppy Feeding Assistant',
          'Shelter Bathing & Grooming Sessions',
          'Foster Home Verification Visits',
          'Website & Content Updates',
          'Shelter Garden & Enrichment Crafting',
          'Dog Walking & Agility Training',
          'Donation Campaign Outreach',
          'Event Logistical Setup'
        ]
      },
      { 
        name: 'availability', 
        label: 'Availability Window', 
        type: 'select', 
        required: true,
        options: [
          'Weekends Only (Sat & Sun)',
          'Weekday Mornings',
          'Weekday Evenings',
          'Saturday Mornings',
          'Sunday Afternoons',
          'Flexible / On Call',
          'Remote Support'
        ]
      },
      { name: 'phone', label: 'Mobile Number (+91)', type: 'tel', required: true, placeholder: '+91 97645 12345' },
      { name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'tanisha.s@gmail.com' },
      { name: 'joining_date', label: 'Enrollment Date', type: 'date', required: true },
      { 
        name: 'status', 
        label: 'Volunteer Status', 
        type: 'select', 
        required: true,
        options: ['Active', 'Inactive'],
        defaultValue: 'Active'
      }
    ],
    filters: [
      {
        key: 'assigned_responsibility',
        label: 'Responsibility',
        options: [
          'Dog Walking & Socialisation',
          'Social Media & Pet Photography',
          'Adoption Drive Event Support',
          'Rescue Ambulance Volunteer',
          'Shelter Bathing & Grooming Sessions'
        ]
      },
      {
        key: 'status',
        label: 'Status',
        options: ['Active', 'Inactive']
      }
    ],
    renderCard: (vol) => {
      const isActive = vol.status === 'Active';
      return `
        <div class="card" style="padding: 20px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 44px; height: 44px; border-radius: 50%; background: var(--teal-100); color: var(--teal-800); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.1rem;">
                  <i class="fa-solid fa-hands-holding-child"></i>
                </div>
                <div>
                  <h4 style="margin: 0; font-size: 15px; font-weight: 700;">${vol.name}</h4>
                  <span style="font-size: 12px; color: var(--text-muted);"><i class="fa-regular fa-clock"></i> ${vol.availability}</span>
                </div>
              </div>
              <span class="badge ${isActive ? 'badge-success' : 'badge-neutral'}">
                <span class="badge-dot"></span>${vol.status}
              </span>
            </div>

            <div style="margin: 10px 0;">
              <span class="badge badge-info">${vol.assigned_responsibility}</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--text-muted); margin: 12px 0;">
              <div><i class="fa-solid fa-phone" style="width: 18px;"></i> ${vol.phone}</div>
              <div><i class="fa-regular fa-envelope" style="width: 18px;"></i> ${vol.email}</div>
              <div><i class="fa-regular fa-calendar-check" style="width: 18px;"></i> Joined: ${vol.joining_date}</div>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); padding-top: 12px;">
            <button type="button" class="btn btn-secondary btn-sm action-btn view" data-id="${vol.volunteer_id}" title="View Details">
              <i class="fa-regular fa-eye"></i> View
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn edit" data-id="${vol.volunteer_id}" title="Edit Volunteer">
              <i class="fa-regular fa-pen-to-square"></i> Edit
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn delete" data-id="${vol.volunteer_id}" title="Delete Volunteer">
              <i class="fa-regular fa-trash-can text-danger"></i>
            </button>
          </div>
        </div>
      `;
    }
  };

  PAWS.VolunteersModule = new PAWS.CrudEngine(PAWS.VolunteersConfig);

})(window);
