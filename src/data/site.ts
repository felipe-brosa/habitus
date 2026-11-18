// Confirmar os contatos antes de publicar. O WhatsApp abaixo é o destino dos
// botões do site anterior; o texto de telefone e o número do imóvel divergem.
export const site = {
  name: 'Habitus',
  city: 'São José do Rio Preto, SP',
  whatsapp: 'https://wa.me/5517996268984?text=Ol%C3%A1!%20Gostaria%20de%20conhecer%20a%20Habitus%20e%20agendar%20uma%20visita.',
  maps: 'https://share.google/zd6Fot30AG4dSIrao',
  instagram: 'https://www.instagram.com/habituscasageriatrica/',
  facebook: 'https://www.facebook.com/habituspensionato/',
};

// Todas as mídias são provisórias, provenientes do Serenovas. Substituir aqui.
export const media = {
  hero: { video: './media/hero.mp4', poster: './media/hero.jpg' },
  values: { video: './media/values.mp4', poster: './media/values.jpg' },
  contact: { video: './media/contact.mp4', poster: './media/contact.jpg' },
  about: './media/about.webp',
  care: './media/care.webp',
  gallery: ['./media/daily.webp', './media/wellness.webp', './media/company.webp'],
};

export const highlights = [
  {
    "title": "Enfermagem 24 horas",
    "icon": "heart",
    "text": "Equipe de enfermagem presente a todo momento. Acompanhamento constante e resposta rápida."
  },
  {
    "title": "Visita médica diária",
    "icon": "cross",
    "text": "Avaliações médicas todos os dias. Controle contínuo da saúde e decisões mais seguras no cuidado."
  },
  {
    "title": "Nutrição personalizada",
    "icon": "leaf",
    "text": "Planejamento alimentar individual de cada residente para manutenção da saúde e bem-estar contínuo."
  }
];

export const services = [
  {
    "title": "06 refeições diárias",
    "image": "./media/daily.webp"
  },
  {
    "title": "Terapia ocupacional",
    "image": "./media/about.webp"
  },
  {
    "title": "Fisioterapia motora e respiratória",
    "image": "./media/wellness.webp"
  },
  {
    "title": "Assistência emergencial",
    "image": "./media/care.webp"
  },
  {
    "title": "Áreas de convivência",
    "image": "./media/estrutura/areas-sociais-640.webp"
  },
  {
    "title": "Serviços de limpeza e lavanderia",
    "image": "./media/estrutura/quartos-privativos-640.webp"
  },
  {
    "title": "Cuidados pessoais e estéticos",
    "image": "./media/company.webp"
  },
  {
    "title": "Horários para visitação familiar",
    "image": "./media/estrutura/areas-verdes-640.webp"
  }
];


export const faqs = [
  {
    "q": "Como funciona o processo de admissão?",
    "a": "O processo começa com uma conversa para entender a necessidade do idoso, seguida de avaliação e orientação completa sobre a rotina e o funcionamento."
  },
  {
    "q": "Como é a adaptação do residente?",
    "a": "A adaptação é acompanhada de perto pela equipe, com atenção individual para garantir conforto e integração à rotina de forma gradual."
  },
  {
    "q": "Quem acompanha o residente no dia a dia?",
    "a": "A equipe é composta por profissionais de enfermagem, com suporte de diferentes áreas para garantir acompanhamento contínuo e adequado."
  },
  {
    "q": "O idoso recebe acompanhamento médico?",
    "a": "Sim. São realizadas avaliações frequentes para monitoramento da saúde e tomada de decisões com mais segurança."
  },
  {
    "q": "O que acontece em situações de emergência?",
    "a": "A unidade conta com suporte para atendimento imediato e encaminhamento seguro sempre que necessário."
  },
  {
    "q": "A família pode visitar e acompanhar a rotina?",
    "a": "Sim. A família pode visitar o residente e acompanhar de perto, com acesso facilitado e contato com a equipe."
  }
];

// Fotografias reais da Habitus, otimizadas em duas resoluções WebP.
export const structure = [
 { title: 'Áreas sociais', text: 'Para visita da família', image: './media/estrutura/areas-sociais-1200.webp' },
 { title: 'Quartos privativos', text: 'Privacidade para o residente', image: './media/estrutura/quartos-privativos-1200.webp' },
 { title: 'Arquitetura acessível', text: 'Adaptada para o cuidado', image: './media/estrutura/arquitetura-acessivel-1200.webp' },
 { title: 'Ambientes climatizados', text: 'Conforto para descanso', image: './media/estrutura/ambientes-climatizados-1200.webp' },
 { title: 'Áreas verdes', text: 'Contato com a natureza', image: './media/estrutura/areas-verdes-1200.webp' },
 { title: 'Piscina com rampa', text: 'Adaptada para fisioterapia', image: './media/estrutura/piscina-com-rampa-1200.webp' },
];
