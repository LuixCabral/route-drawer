# RouteDrawer

Plataforma simples e direta para desenhar percursos de treino no mapa com base na localização desejada, sem necessidade de login, inspirada na experiência visual do Strava Maps.

## Funcionalidades

- **Mapa interativo Mapbox GL JS**: estilos *Ruas*, *Outdoors* e *Satélite*, além de relevo **3D** e busca de localização por endereço/cidade.
- **Desenho manual & Seguir ruas**: clique no mapa para traçar o percurso livremente ponto a ponto (arrastando ou removendo marcadores) ou ative *Seguir Ruas* (Mapbox Directions).
- **Métricas em tempo real**: distância total (`km`), tempo estimado, pace desejado (`min/km` + presets por modalidade), velocidade média (`km/h`) e altimetria (ganho `D+`, perda `D-`, altitude mín/máx e inclinação média via Open-Meteo Elevation API).
- **Gráfico de altimetria interativo**: passe o mouse no perfil de elevação para localizar o ponto exato no mapa.
- **Exportação de relatório em PNG**: gera um card visual em alta resolução com captura do mapa, métricas completas e gráfico de altimetria pronto para compartilhar.
- **Meus Percursos (local)**: salve e recarregue seus percursos no navegador sem criar conta.

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- Mapbox GL JS
- Lucide Icons

## Como rodar localmente

```bash
npm install
cp .env.example .env.local
# Adicione seu token público do Mapbox em VITE_MAPBOX_TOKEN no .env.local
# (ou cole diretamente pela interface clicando em "Configurar Token")
npm run dev
```
