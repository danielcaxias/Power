export const EXERCISES = [
  // Peito
  ['Supino reto com barra','Peito','Barra'],['Supino inclinado com halteres','Peito','Halteres'],['Supino declinado com barra','Peito','Barra'],['Supino reto com halteres','Peito','Halteres'],['Crucifixo máquina','Peito','Máquina'],['Crucifixo inclinado com halteres','Peito','Halteres'],['Crossover na polia alta','Peito','Cabo'],['Crossover na polia baixa','Peito','Cabo'],['Flexão de braços','Peito','Peso corporal'],['Flexão com pés elevados','Peito','Peso corporal'],['Paralelas com foco no peito','Peito','Peso corporal'],
  // Costas
  ['Puxada frontal','Costas','Máquina'],['Puxada supinada','Costas','Máquina'],['Puxada neutra','Costas','Máquina'],['Remada curvada','Costas','Barra'],['Remada unilateral','Costas','Halteres'],['Remada baixa','Costas','Cabo'],['Remada cavalinho','Costas','Máquina'],['Remada apoiada no banco','Costas','Halteres'],['Pullover na polia','Costas','Cabo'],['Barra fixa pronada','Costas','Peso corporal'],['Barra fixa supinada','Costas','Peso corporal'],['Chin-up','Costas','Peso corporal'],
  // Ombros
  ['Desenvolvimento com halteres','Ombros','Halteres'],['Desenvolvimento militar','Ombros','Barra'],['Desenvolvimento na máquina','Ombros','Máquina'],['Elevação lateral','Ombros','Halteres'],['Elevação lateral na polia','Ombros','Cabo'],['Elevação frontal','Ombros','Halteres'],['Crucifixo inverso','Ombros','Máquina'],['Face pull','Ombros','Cabo'],['Encolhimento','Ombros','Halteres'],
  // Bíceps
  ['Rosca direta','Bíceps','Barra'],['Rosca direta com halteres','Bíceps','Halteres'],['Rosca alternada','Bíceps','Halteres'],['Rosca martelo','Bíceps','Halteres'],['Rosca inclinada','Bíceps','Halteres'],['Rosca Scott','Bíceps','Máquina'],['Rosca concentrada','Bíceps','Halteres'],['Rosca na polia','Bíceps','Cabo'],
  // Tríceps
  ['Tríceps na polia','Tríceps','Cabo'],['Tríceps francês','Tríceps','Halteres'],['Tríceps testa','Tríceps','Barra'],['Tríceps coice','Tríceps','Halteres'],['Tríceps unilateral na polia','Tríceps','Cabo'],['Supino fechado','Tríceps','Barra'],['Paralelas com foco no tríceps','Tríceps','Peso corporal'],
  // Antebraços
  ['Rosca de punho','Antebraço','Halteres'],['Rosca de punho inversa','Antebraço','Barra'],['Pronação de punho','Antebraço','Halteres'],['Farmer walk','Antebraço','Halteres'],
  // Quadríceps
  ['Agachamento livre','Quadríceps','Barra'],['Agachamento frontal','Quadríceps','Barra'],['Agachamento goblet','Quadríceps','Halteres'],['Leg press','Quadríceps','Máquina'],['Cadeira extensora','Quadríceps','Máquina'],['Afundo','Quadríceps','Halteres'],['Agachamento búlgaro','Quadríceps','Halteres'],['Hack squat','Quadríceps','Máquina'],['Passada caminhando','Quadríceps','Halteres'],
  // Posterior de coxa
  ['Mesa flexora','Posterior de coxa','Máquina'],['Cadeira flexora','Posterior de coxa','Máquina'],['Stiff','Posterior de coxa','Barra'],['Levantamento terra romeno','Posterior de coxa','Barra'],['Flexora unilateral','Posterior de coxa','Máquina'],
  // Glúteos
  ['Elevação pélvica','Glúteos','Barra'],['Elevação pélvica na máquina','Glúteos','Máquina'],['Coice na polia','Glúteos','Cabo'],['Abdução de quadril','Glúteos','Máquina'],['Extensão de quadril','Glúteos','Peso corporal'],['Agachamento sumô','Glúteos','Halteres'],
  // Panturrilhas
  ['Panturrilha em pé','Panturrilhas','Máquina'],['Panturrilha sentada','Panturrilhas','Máquina'],['Panturrilha no leg press','Panturrilhas','Máquina'],
  // Core
  ['Prancha','Core','Peso corporal'],['Prancha lateral','Core','Peso corporal'],['Abdominal infra','Core','Peso corporal'],['Abdominal crunch','Core','Peso corporal'],['Abdominal na polia','Core','Cabo'],['Elevação de pernas','Core','Peso corporal'],['Dead bug','Core','Peso corporal'],['Pallof press','Core','Cabo'],['Ab wheel','Core','Peso corporal'],
  // Calistenia e corpo inteiro
  ['Flexão diamante','Peito','Peso corporal'],['Flexão arqueiro','Peito','Peso corporal'],['Pike push-up','Ombros','Peso corporal'],['Handstand push-up','Ombros','Peso corporal'],['Australian pull-up','Costas','Peso corporal'],['Muscle-up','Costas','Peso corporal'],['Pistol squat','Quadríceps','Peso corporal'],['Avanço com peso corporal','Quadríceps','Peso corporal'],['Burpee','Corpo inteiro','Peso corporal'],['Mountain climber','Core','Peso corporal'],['Agachamento com salto','Quadríceps','Peso corporal'],
  // Mobilidade e alongamento
  ['Mobilidade de quadril','Mobilidade','Peso corporal'],['Rotação torácica','Mobilidade','Peso corporal'],['Alongamento de peitoral','Mobilidade','Peso corporal'],['Mobilidade de tornozelo','Mobilidade','Peso corporal'],['Alongamento de flexores do quadril','Mobilidade','Peso corporal'],['Mobilidade de ombros','Mobilidade','Peso corporal'],['Alongamento de posterior de coxa','Mobilidade','Peso corporal'],['Alongamento de quadríceps','Mobilidade','Peso corporal'],['Alongamento de panturrilha','Mobilidade','Peso corporal'],['Alongamento de dorsal','Mobilidade','Peso corporal'],['Rotação externa de ombro','Mobilidade','Elástico'],['Cat-cow','Mobilidade','Peso corporal'],['World’s greatest stretch','Mobilidade','Peso corporal'],['90/90 de quadril','Mobilidade','Peso corporal']
].map(([name, muscle, equipment], index) => ({ id: 'exercise-' + (index + 1), name, muscle, equipment }));

export const MOBILITY_STARTER = [
  'Mobilidade de quadril','Rotação torácica','Alongamento de peitoral',
  'Mobilidade de tornozelo','Alongamento de flexores do quadril',
  'Mobilidade de ombros','Alongamento de posterior de coxa',
  'Alongamento de quadríceps','Alongamento de panturrilha',
  'Alongamento de dorsal','Rotação externa de ombro','Cat-cow',
  'World’s greatest stretch','90/90 de quadril'
];
