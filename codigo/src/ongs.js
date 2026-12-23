/* As ONGs dos anúncios sociais. Para incluir uma, copie um bloco e ponha a foto quadrada em src/ongs/.
   id: nunca muda nem se repete, porque fica gravado no aparelho das pessoas. categoria: 'animal' ou 'humana'.
   foto: nome do arquivo em src/ongs/; vazio ('') mostra as iniciais. Dados conferidos em 23/12/2026. */
const ONGS = [
  {
    id: 'balaio',
    nome: 'Balaio de Gatos',
    instagram: '@balaiodegatos.fsa',
    link: 'https://www.instagram.com/balaiodegatos.fsa/',
    cnpj: '60.131.303/0001-75',
    cidade: 'Formosa-GO',
    categoria: 'animal',
    descricao: 'Castração gratuita e a valor social para tutores em vulnerabilidade; resgate e adoção de gatos.',
    foto: 'balaio.jpg'
  },
  {
    id: 'amigocao',
    nome: 'Amigo Cão Formosa',
    instagram: '@amigocaofsa',
    link: 'https://www.instagram.com/amigocaofsa/',
    cnpj: '50.302.747/0001-72',
    cidade: 'Formosa-GO',
    categoria: 'animal',
    descricao: 'Resgate, tratamento, castração e adoção de cães e gatos desde 2012.',
    foto: 'amigocao.jpg'
  },
  {
    id: 'afap',
    nome: 'AFAP – Anjos de Quatro Patas',
    instagram: '@afapformosa',
    link: 'https://www.instagram.com/afapformosa/',
    cnpj: '28.080.673/0001-18',
    cidade: 'Formosa-GO',
    categoria: 'animal',
    descricao: 'Proteção animal, resgate e adoção responsável.',
    foto: 'afap.jpg'
  },
  {
    id: 'vidadecao',
    nome: 'Associação Vida de Cão',
    instagram: '@associacaovidadecao',
    link: 'https://www.instagram.com/associacaovidadecao/',
    cnpj: '24.616.771/0001-76',
    cidade: 'Inhumas-GO',
    categoria: 'animal',
    descricao: 'Castração de animais de rua e de famílias de baixa renda.',
    foto: 'vidadecao.jpg'
  },
  {
    id: 'aspaan',
    nome: 'ASPAAN',
    instagram: '@aspaananapolis',
    link: 'https://www.instagram.com/aspaananapolis/',
    cnpj: '11.102.088/0001-79',
    cidade: 'Anápolis-GO',
    categoria: 'animal',
    descricao: 'Abriga mais de 500 animais e castra gratuitamente para famílias de baixa renda.',
    foto: 'aspaan.jpg'
  },
  {
    id: 'florafauna',
    nome: 'Abrigo Flora e Fauna',
    instagram: '@abrigofloraefauna',
    link: 'https://www.instagram.com/abrigofloraefauna/',
    cnpj: '12.309.457/0001-61',
    cidade: 'Gama-DF',
    categoria: 'animal',
    descricao: 'Acolhe cerca de 900 cães e gatos resgatados; adoção responsável.',
    foto: 'florafauna.jpg'
  },
  {
    id: 'proanima',
    nome: 'ProAnima DF',
    instagram: '@proanimadf',
    link: 'https://www.instagram.com/proanimadf/',
    cnpj: '05.992.115/0001-23',
    cidade: 'Brasília-DF',
    categoria: 'animal',
    descricao: 'Proteção e defesa dos animais e educação ambiental desde 2003.',
    foto: 'proanima.jpg'
  },
  {
    id: 'larsaovicente',
    nome: 'Lar São Vicente de Paulo',
    instagram: '@larssvp_fsa',
    link: 'https://www.instagram.com/larssvp_fsa/',
    cnpj: '01.738.830/0001-83',
    cidade: 'Formosa-GO',
    categoria: 'humana',
    descricao: 'Acolhimento de cerca de 117 idosos com vínculos fragilizados.',
    foto: 'larsaovicente.jpg'
  },
  {
    id: 'apae',
    nome: 'APAE Formosa',
    instagram: '@apaeformosa',
    link: 'https://www.instagram.com/apaeformosa/',
    cnpj: '02.158.129/0001-58',
    cidade: 'Formosa-GO',
    categoria: 'humana',
    descricao: 'Educação especial e assistência a pessoas com deficiência.',
    foto: 'apae.jpg'
  },
  {
    id: 'appaf',
    nome: 'APPAF – Autismo Formosa',
    instagram: '@appafformosa',
    link: 'https://www.instagram.com/appafformosa/',
    cnpj: '32.504.690/0001-02',
    cidade: 'Formosa-GO',
    categoria: 'humana',
    descricao: 'Centro de apoio e inclusão aos autistas.',
    foto: 'appaf.jpg'
  },
  {
    id: 'aedsf',
    nome: 'AEDSF – Surdos de Formosa',
    instagram: '@aedsf.oficial',
    link: 'https://www.instagram.com/aedsf.oficial/',
    cnpj: '23.067.500/0001-46',
    cidade: 'Formosa-GO',
    categoria: 'humana',
    descricao: 'Inclusão da comunidade surda: Libras, profissionalização e esporte.',
    foto: 'aedsf.jpg'
  },
  {
    id: 'madreeugenia',
    nome: 'Centro Social Madre Eugênia Ravasco',
    instagram: '@centrosocialmeeugenia',
    link: 'https://www.instagram.com/centrosocialmeeugenia/',
    cnpj: '33.812.074/0007-77',
    cidade: 'Formosa-GO',
    categoria: 'humana',
    descricao: 'Capacitação profissional para a comunidade carente.',
    foto: 'madreeugenia.jpg'
  },
  {
    id: 'semear',
    nome: 'Projeto Semear',
    instagram: '@ongprojetosemear',
    link: 'https://www.instagram.com/ongprojetosemear/',
    cnpj: '05.039.050/0001-04',
    cidade: 'Goiânia-GO',
    categoria: 'humana',
    descricao: 'Crianças, idosos e famílias: educação, esporte e doação semanal de alimentos.',
    foto: 'semear.jpg'
  },
  {
    id: 'jugotinhas',
    nome: 'Instituto Ju Gotinhas de Amor',
    instagram: '@jugotinhasdeamor',
    link: 'https://www.instagram.com/jugotinhasdeamor/',
    cnpj: '46.787.310/0001-07',
    cidade: 'Goiânia-GO',
    categoria: 'humana',
    descricao: 'Cestas básicas para famílias em vulnerabilidade social.',
    foto: 'jugotinhas.jpg'
  }
];
