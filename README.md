<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1b2a,50:1e5fbf,100:4fc3f7&height=220&section=header&text=AutoCare&fontSize=64&fontColor=ffffff&fontAlignY=38&desc=Sistema%20de%20Gest%C3%A3o%20para%20Oficina%20Mec%C3%A2nica&descSize=20&descAlignY=60" alt="AutoCare" width="100%">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=18&duration=3000&pause=1000&color=4FC3F7&center=true&vCenter=true&width=520&lines=Clientes+%C2%B7+Ve%C3%ADculos+%C2%B7+Pe%C3%A7as+%C2%B7+Ordens+de+Servi%C3%A7o;Node.js+%2B+Express+%2B+EJS+%2B+MySQL" alt="Typing SVG">

<br><br>

![Node.js](https://img.shields.io/badge/Node.js-0d1b2a?style=for-the-badge&logo=nodedotjs&logoColor=4fc3f7)
![Express](https://img.shields.io/badge/Express-0d1b2a?style=for-the-badge&logo=express&logoColor=4fc3f7)
![EJS](https://img.shields.io/badge/EJS-0d1b2a?style=for-the-badge&logo=ejs&logoColor=4fc3f7)
![MySQL](https://img.shields.io/badge/MySQL-0d1b2a?style=for-the-badge&logo=mysql&logoColor=4fc3f7)
![JavaScript](https://img.shields.io/badge/JavaScript-0d1b2a?style=for-the-badge&logo=javascript&logoColor=4fc3f7)
![HTML5](https://img.shields.io/badge/HTML5-0d1b2a?style=for-the-badge&logo=html5&logoColor=4fc3f7)
![CSS3](https://img.shields.io/badge/CSS3-0d1b2a?style=for-the-badge&logo=css3&logoColor=4fc3f7)

<br>

![Curso](https://img.shields.io/badge/Curso-Tecnologia_da_Informa%C3%A7%C3%A3o-1e5fbf?style=flat-square)
![Disciplina](https://img.shields.io/badge/Disciplina-Desenvolvimento_de_Sistemas_Web_III-1e5fbf?style=flat-square)
![Institui%C3%A7%C3%A3o](https://img.shields.io/badge/QI_Faculdade-Canoas%2C_RS-4fc3f7?style=flat-square)

<br>

<!-- Troque pelo print principal do sistema -->
<img src="docs/screenshots/banner.png" alt="AutoCare - tela inicial" width="800">

</div>

---

## 🔹 Sobre o projeto

O **AutoCare** é um sistema web para gerenciar o dia a dia de uma oficina mecânica: cadastro de clientes e veículos, controle de peças em estoque e abertura de ordens de serviço, tudo em um só lugar.

Foi desenvolvido como projeto final da disciplina **Desenvolvimento de Sistemas Web III**, entregue em etapas (protótipo de telas → codificação).

> 💙 Projeto acadêmico, não destinado a uso em produção.

---

## 🔹 Funcionalidades

Cada módulo possui **CRUD completo** (criar, listar, editar e excluir):

| Módulo | O que faz |
|:---|:---|
| 👤 **Clientes** | Cadastro e manutenção dos dados dos clientes |
| 🚗 **Veículos** | Veículos vinculados aos clientes |
| ⚙️ **Peças** | Código, nome, descrição, valor unitário e quantidade em estoque |
| 📋 **Ordens de Serviço** | Registro e acompanhamento dos serviços realizados |

---

## 🔹 Screenshots

<div align="center">

| Início | Clientes |
|:---:|:---:|
| <img src="docs/screenshots/index.png" alt="Início"> | <img src="docs/screenshots/clientes.png" alt="Clientes"> |

| Veículos | Peças |
|:---:|:---:|
| <img src="docs/screenshots/veiculos.png" alt="Veículos"> | <img src="docs/screenshots/pecas.png" alt="Peças"> |

| Ordem de Serviço |
|:---:|
| <img src="docs/screenshots/ordem.png" alt="Ordem de Serviço" width="600"> |

</div>

---

## 🔹 Tecnologias

| Camada | Tecnologias |
|:---|:---|
| **Back-end** | `Node.js` · `Express` · `mysql2` |
| **Front-end** | `EJS` · `HTML5` · `CSS3` · `JavaScript` |
| **Banco de dados** | `MySQL` |
| **Ferramentas** | `Git` · `GitHub` · `Visual Studio Code` |

---

## 🔹 Estrutura do projeto

```
autocare/
├── database/        # conexão com o MySQL (pool)
├── public/          # style.css e script.js
├── views/           # index, veiculo, pecas, ordem (.ejs)
├── server.js        # servidor Express (porta 3000)
└── package.json
```

> Ajuste os nomes das pastas conforme a estrutura real do seu repositório.

---

## 🔹 Como executar

**Pré-requisitos:** Node.js e MySQL instalados.

```bash
# 1. Clone o repositório
git clone https://github.com/brunaprado542-sys/autocare.git
cd autocare

# 2. Instale as dependências
npm install

# 3. Crie o banco de dados no MySQL
#    (base "autocare", localhost:3306)

# 4. Inicie o servidor
node server.js
```

Acesse em **http://localhost:3000**

---

## 🔹 Equipe

- Bruna Prado
- Gustavo da Silva Arenhart
- Rafaella Eduarda Fernandes Medeiros

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:4fc3f7,50:1e5fbf,100:0d1b2a&height=120&section=footer" width="100%" alt="">

Feito com 💙 na **QI Faculdade & Escola Técnica** · Canoas, RS

</div>
