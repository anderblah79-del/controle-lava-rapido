# ITAPE WASH — Controle de serviços

Site estático em HTML, CSS e JavaScript, pronto para publicação no **GitHub Pages**.

## Recursos
- Cadastro de clientes e veículos (carro, moto e outros).
- Registro do serviço, data e hora de entrada e conclusão, status, valor e observações.
- Histórico com busca e filtros por período e status.
- Edição e exclusão de registros.
- PDF individual com ficha do cliente, veículo e atendimento.
- Relatório PDF por período, com relação de serviços e total financeiro.
- Dados salvos no `localStorage` do navegador.

## Como publicar gratuitamente no GitHub Pages
1. Entre em https://github.com e crie um repositório. Exemplo: `controle-lava-rapido`.
2. Deixe o repositório como **Public** (ou confira as condições do seu plano para Pages em repositório privado).
3. Envie os arquivos `index.html`, `style.css`, `app.js` e `README.md` para a raiz do repositório.
4. Abra **Settings → Pages**.
5. Em **Build and deployment**, escolha **Deploy from a branch**.
6. Selecione a branch `main` e a pasta `/ (root)`, depois clique em **Save**.
7. Aguarde a publicação. O GitHub mostrará o endereço do site na área de Pages.

## Importante sobre os dados
Esta versão não usa servidor nem banco de dados. Os dados ficam no navegador e dispositivo em que foram cadastrados. Limpar os dados do navegador pode apagá-los; computadores e celulares diferentes não compartilham registros automaticamente. O gerador de PDF usa jsPDF por CDN, então precisa de conexão com a internet para carregar a biblioteca.

Para uso por vários funcionários ou acesso aos mesmos registros em vários aparelhos, será necessário adicionar autenticação e banco de dados (por exemplo, Supabase ou Firebase).
