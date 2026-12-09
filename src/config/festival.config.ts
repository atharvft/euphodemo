export interface FestivalConfig {
  name: string;
  edition: string;
  tagline: string;
  institution: string;
  shortInstitution: string;
  descriptor: string;
  formerName: string;
  demoDays: number;
  dailyHours: string;
  timezone: string;
  contact: {
    email: string;
    phone: string;
    instagram: string;
  };
  leaderboardGroupBy: 'class' | 'department' | 'house';
}

export const FESTIVAL_CONFIG: FestivalConfig = {
  name: 'EUPHORIA',
  edition: '27',
  tagline: '',
  institution: 'Don Bosco Centre for Learning, Kurla',
  shortInstitution: 'DBCL · KURLA',
  descriptor: 'Annual intra-collegiate cultural & sports festival',
  formerName: 'Hysteria',
  demoDays: 4,
  dailyHours: '09:00–18:00',
  timezone: 'Asia/Kolkata',
  contact: {
    email: 'euphoria.desk@dbcl.org',
    phone: 'Campus Helpdesk · Ext 2027',
    instagram: '@euphoriadbcl',
  },
  leaderboardGroupBy: 'class',
};
