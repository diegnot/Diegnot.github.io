# Meu treino de hipertrofia

Aplicativo web responsivo para acompanhar treinos, peso corporal e cargas, feito em HTML, CSS e JavaScript puro.

## Como visualizar
Abra `index.html` no navegador ou publique o conteúdo desta pasta em um repositório GitHub e ative o GitHub Pages em **Settings → Pages**.

## Estrutura
- `index.html`: estrutura das telas e treinos.
- `styles.css`: estilos responsivos.
- `app.js`: registros e histórico salvos no `localStorage` do navegador.
- `assets/`: GIFs demonstrativos dos cinco exercícios do Treino C.

## Observação
Os registros ficam armazenados localmente no navegador/dispositivo. Para sincronizar os dados entre iPhone e outros dispositivos, será necessário adicionar um backend ou serviço de autenticação e banco de dados.


## Evolução e desempenho
A página `registros.html` apresenta a evolução das cargas por treino e exercício. `registros.js` lê os mesmos registros locais gravados pelo aplicativo, sem apagar o histórico existente.
