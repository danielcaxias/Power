export const EXERCISES = [
  ['Supino reto com barra','Peito','Barra'],['Supino inclinado com halteres','Peito','Halteres'],['Crucifixo máquina','Peito','Máquina'],['Flexão de braços','Peito','Peso corporal'],
  ['Puxada frontal','Costas','Máquina'],['Remada curvada','Costas','Barra'],['Remada unilateral','Costas','Halteres'],['Barra fixa','Costas','Peso corporal'],
  ['Desenvolvimento com halteres','Ombros','Halteres'],['Elevação lateral','Ombros','Halteres'],['Crucifixo inverso','Ombros','Máquina'],
  ['Rosca direta','Bíceps','Barra'],['Rosca martelo','Bíceps','Halteres'],['Tríceps na polia','Tríceps','Cabo'],['Tríceps francês','Tríceps','Halteres'],
  ['Agachamento livre','Quadríceps','Barra'],['Leg press','Quadríceps','Máquina'],['Cadeira extensora','Quadríceps','Máquina'],['Mesa flexora','Posterior de coxa','Máquina'],['Stiff','Posterior de coxa','Barra'],['Elevação pélvica','Glúteos','Barra'],['Panturrilha em pé','Panturrilhas','Máquina'],
  ['Prancha','Core','Peso corporal'],['Abdominal infra','Core','Peso corporal'],['Farmer walk','Antebraço','Halteres'],
  ['Mobilidade de quadril','Mobilidade','Peso corporal'],['Rotação torácica','Mobilidade','Peso corporal'],['Alongamento de peitoral','Mobilidade','Peso corporal']
].map(([name, muscle, equipment], index) => ({ id: 'exercise-' + (index + 1), name, muscle, equipment }));
export const MOBILITY_STARTER = ['Mobilidade de quadril','Rotação torácica','Alongamento de peitoral','Mobilidade de tornozelo','Alongamento de flexores do quadril','Mobilidade de ombros'];
