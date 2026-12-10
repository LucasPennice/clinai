export interface HceHistory {
  hceId: string;
  conditions: { code: string; description: string; since: string }[];
  medications: { name: string; dose: string; frequency: string }[];
  allergies: { substance: string; reaction: string }[];
  surgeries: { procedure: string; year: number }[];
  encounters: { date: string; specialty: string; reason: string }[];
}

const emptyHistory = (hceId: string): HceHistory => ({
  hceId,
  conditions: [],
  medications: [],
  allergies: [],
  surgeries: [],
  encounters: []
});

const hypertensive = (hceId: string): HceHistory => ({
  hceId,
  conditions: [
    { code: 'I10', description: 'Hipertensión arterial esencial', since: '2016' },
    { code: 'E78.0', description: 'Hipercolesterolemia pura', since: '2019' }
  ],
  medications: [
    { name: 'Enalapril', dose: '10 mg', frequency: 'cada 12 horas' },
    { name: 'Atorvastatina', dose: '20 mg', frequency: 'una vez por día' }
  ],
  allergies: [{ substance: 'Penicilina', reaction: 'Urticaria' }],
  surgeries: [{ procedure: 'Apendicectomía', year: 1998 }],
  encounters: [
    { date: '2025-03-10', specialty: 'clinica-medica', reason: 'Control de presión arterial' },
    { date: '2025-09-02', specialty: 'cardiologia', reason: 'Ecocardiograma de control' }
  ]
});

const asthmatic = (hceId: string): HceHistory => ({
  hceId,
  conditions: [{ code: 'J45.9', description: 'Asma no especificada', since: '2008' }],
  medications: [{ name: 'Salbutamol inhalado', dose: '100 mcg', frequency: 'a demanda' }],
  allergies: [],
  surgeries: [],
  encounters: [{ date: '2025-06-21', specialty: 'neumonologia', reason: 'Espirometría de control' }]
});

export const histories: HceHistory[] = [
  hypertensive('hce-0001'),
  asthmatic('hce-0002'),
  hypertensive('hce-0003'),
  asthmatic('hce-0004'),
  emptyHistory('hce-0005'),
  hypertensive('hce-0006'),
  asthmatic('hce-0007'),
  hypertensive('hce-0010'),
  emptyHistory('hce-0011')
];
