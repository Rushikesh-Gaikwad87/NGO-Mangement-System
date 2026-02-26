export const ngos = [
  {
    id: 'ngo-101',
    name: 'Green Horizon Initiative',
    category: 'Environment',
    description: 'Urban climate resilience through tree cover, lake restoration, and eco-education.',
    fullDescription:
      'Green Horizon Initiative partners with local communities, schools, and civic agencies to improve urban climate resilience. Through native tree plantation drives, lake restoration, and sustainability education, the organization builds long-term environmental stewardship and measurable ecological outcomes.',
    services: [
      'Urban afforestation programs',
      'Lake and watershed restoration',
      'School sustainability workshops',
      'Community climate awareness campaigns'
    ],
    contact: {
      email: 'hello@greenhorizon.org',
      phone: '+91 80 4001 2040',
      website: 'https://greenhorizon.org'
    },
    location: 'Bengaluru',
    logo: './images/logo-env.png',
    coverImage: './images/ngo-env.jpg',
    verifiedStatus: true,
    impact: '120K trees planted in 24 months',
    mission:
      'Restoring urban ecology through tree plantations, water body rejuvenation, and climate education.',
    raised: 74000,
    target: 100000,
    volunteers: 420,
    verified: true,
    updates: ['Completed 3 lake cleanups this quarter', 'Partnered with 12 schools for eco clubs']
  },
  {
    id: 'ngo-102',
    name: 'Bright Futures Collective',
    category: 'Education',
    description: 'Digital-first learning programs that improve educational outcomes for underserved youth.',
    fullDescription:
      'Bright Futures Collective enables equitable access to modern education by running blended learning hubs, mentoring programs, and digital literacy tracks. The organization collaborates with teachers and parents to ensure students build foundational and career-ready skills.',
    services: [
      'Digital classroom enablement',
      'After-school STEM mentoring',
      'Scholarship and career readiness support',
      'Teacher upskilling and curriculum support'
    ],
    contact: {
      email: 'contact@brightfuturescollective.org',
      phone: '+91 20 4600 1166',
      website: 'https://brightfuturescollective.org'
    },
    location: 'Pune',
    logo: './images/logo-edu.png',
    coverImage: './images/ngo-edu.jpg',
    verifiedStatus: true,
    impact: '8,500 students enrolled in digital learning tracks',
    mission: 'Delivering equitable digital education access for underserved children and youth.',
    raised: 56000,
    target: 80000,
    volunteers: 210,
    verified: true,
    updates: ['Launched after-school STEM camps', 'Distributed 1,200 refurbished devices']
  },
  {
    id: 'ngo-103',
    name: 'CareBridge Health Network',
    category: 'Healthcare',
    description: 'Community health access with mobile camps, diagnostics, and telemedicine networks.',
    fullDescription:
      'CareBridge Health Network improves preventive and primary care access for underserved populations through mobile health units, telemedicine support, and women and child health initiatives. Their integrated referral model helps patients continue care after first contact.',
    services: [
      'Mobile medical camps',
      'Rural telemedicine consultations',
      'Maternal and child health support',
      'Basic diagnostics and health screening'
    ],
    contact: {
      email: 'support@carebridgehealth.org',
      phone: '+91 40 4802 7788',
      website: 'https://carebridgehealth.org'
    },
    location: 'Hyderabad',
    logo: './images/logo-health.png',
    coverImage: './images/ngo-health.jpg',
    verifiedStatus: false,
    impact: '26 mobile health camps across rural clusters',
    mission: 'Improving preventive healthcare access through telemedicine and mobile diagnostics.',
    raised: 49000,
    target: 90000,
    volunteers: 150,
    verified: false,
    updates: ['Rolled out maternal health helpline', 'Reached 4,000 patients this month']
  },
  {
    id: 'ngo-104',
    name: 'Shelter First Foundation',
    category: 'Community',
    description: 'Emergency shelter and livelihood support for high-risk and disaster-affected families.',
    fullDescription:
      'Shelter First Foundation provides immediate shelter relief and medium-term livelihood support for vulnerable households. The team works with local administrations and volunteers to deliver emergency kits, run support centers, and strengthen community resilience.',
    services: [
      'Emergency shelter kits and relief',
      'Community support center operations',
      'Livelihood rehabilitation assistance',
      'Seasonal risk preparedness programs'
    ],
    contact: {
      email: 'team@shelterfirstfoundation.org',
      phone: '+91 11 4300 9090',
      website: 'https://shelterfirstfoundation.org'
    },
    location: 'Delhi',
    logo: './images/default.png',
    coverImage: './images/ngo-env.jpg',
    verifiedStatus: true,
    impact: '2,100 families supported with emergency shelter kits',
    mission: 'Building resilient communities with rapid response shelter and livelihood support.',
    raised: 88000,
    target: 110000,
    volunteers: 310,
    verified: true,
    updates: ['Opened 2 new community support centers', 'Scaled winter relief campaign']
  }
];

export const dashboardStats = [
  { label: 'Registered NGOs', value: '120+' },
  { label: 'Monthly Donations', value: '$180K' },
  { label: 'Active Volunteers', value: '6.4K' },
  { label: 'Cities Covered', value: '48' }
];

export const storageKeys = {
  registrations: 'ngo-platform-registrations',
  donations: 'ngo-platform-donations',
  volunteers: 'ngo-platform-volunteers',
  ngoReviews: 'ngo-platform-ngo-reviews',
  adminSession: 'ngo-platform-admin-session'
};
