export type Level = 'Beginner' | 'Intermediate' | 'Advanced';
export interface Topic { id: string; name: string; category: string; level: Level; summary: string; needs: string[]; lesson?: { module: string; section: number } }

export const categories = [
  { id: 'ai', name: 'Artificial Intelligence', blurb: 'How machines search, reason and decide.' },
  { id: 'ml', name: 'Machine Learning', blurb: 'Models that learn patterns from data.' },
  { id: 'dl', name: 'Deep Learning', blurb: 'Layered networks and how they train.' },
  { id: 'gen', name: 'Generative AI and LLMs', blurb: 'Tokens, attention, retrieval and agents.' },
  { id: 'be', name: 'Backend Development', blurb: 'Requests, servers, APIs and identity.' },
  { id: 'db', name: 'Database Engineering', blurb: 'How data is stored, indexed and queried.' },
  { id: 'fe', name: 'Frontend Development', blurb: 'What the browser builds and redraws.' },
  { id: 'ops', name: 'Cloud, DevOps and MLOps', blurb: 'Shipping and running software.' },
  { id: 'data', name: 'Data Science and Engineering', blurb: 'Collecting, cleaning and moving data.' },
];

const L: Record<string, Level> = { B: 'Beginner', I: 'Intermediate', A: 'Advanced' };
// id | name | level | summary | prerequisites
const raw: Record<string, string> = {
ai: `what-is-ai|What is AI?|B|Software that performs tasks we associate with human judgement, such as recognising, planning or deciding.|
ai-types|Types of AI|B|Narrow AI does specific tasks and is what exists today. General AI remains hypothetical.|what-is-ai
rules|Rule-based systems|B|Programs that act by applying hand-written if-then rules.|what-is-ai
intelligent-agents|Intelligent agents|B|Anything that perceives its environment and chooses actions to reach a goal.|what-is-ai
search|Search algorithms|I|Methods such as BFS and A* that explore possible states to find a path to a goal.|what-is-ai
knowledge|Knowledge representation|I|Ways to encode facts and relationships so a program can reason over them.|rules
expert|Expert systems|I|Rule bases plus an inference engine that mimic a specialist in a narrow field.|rules,knowledge`,
ml: `supervised|Supervised learning|B|Learning a mapping from inputs to known answers, using labelled examples.|what-is-ai
unsupervised|Unsupervised learning|B|Finding structure, such as groups, in data with no labels.|what-is-ai
reinforcement|Reinforcement learning|A|An agent learns by acting and receiving rewards over time.|intelligent-agents
linreg|Linear regression|B|Predicts a number as a weighted sum of inputs.|supervised
logreg|Logistic regression|B|A weighted sum passed through a sigmoid to give a probability of a class.|linreg
trees|Decision trees|B|Predicts by asking a chain of yes or no questions learned from data.|supervised
forests|Random forests|I|Many randomised decision trees that vote, which reduces overfitting.|trees
kmeans|K-means clustering|I|Groups points around k centres by repeatedly assigning and re-averaging.|unsupervised
training|Model training|B|Adjusting a model's parameters to reduce error on examples.|supervised
split|Training vs testing|B|Holding data back to measure performance on examples the model never saw.|training
overfit|Overfitting and underfitting|I|Memorising noise versus being too simple to capture the pattern.|split
features|Feature engineering|I|Turning raw data into inputs that make the pattern easier to learn.|preprocess
preprocess|Data preprocessing|B|Fixing, encoding and scaling data before a model sees it.|supervised
scaling|Normalization and standardization|B|Rescaling features to a fixed range, or to zero mean and unit variance.|preprocess
evaluation|Model evaluation|I|Measuring quality with metrics such as accuracy, precision, recall or error.|split`,
dl: `neural-networks|Neural networks|B|Layers of simple units whose weighted connections are learned from data.|
neurons|Artificial neurons|B|A unit that sums weighted inputs, adds a bias and applies an activation.|
weights|Weights and biases|B|The adjustable numbers that decide what a network computes.|neurons
activation|Activation functions|B|Non-linear functions that let layers model curved boundaries.|neurons
forward|Forward propagation|B|Computing the output layer by layer from the inputs.|weights,activation
backprop|Backpropagation|I|Using the chain rule to find how each weight affects the error.|forward
gradient|Gradient descent|I|Repeatedly stepping weights against the slope of the loss.|forward
cnn|CNN|A|Networks that slide small shared filters across images.|neural-networks
rnn|RNN|A|Networks that process sequences while carrying a hidden state.|neural-networks
lstm|LSTM|A|An RNN with gates that control what is remembered and forgotten.|rnn
transformers|Transformers|A|Architecture built on attention that processes a sequence in parallel.|neural-networks,attention
attention|Attention mechanism|A|Lets each position weigh how much to draw from other positions.|neural-networks`,
gen: `genai|What is Generative AI?|B|Models that produce new text, images, audio or code from learned patterns.|what-is-ai
llm|Large Language Models|I|Large networks trained to predict the next token in text.|transformers,tokens
tokens|Tokens and tokenization|B|Splitting text into the units a language model reads, often parts of words.|
embeddings|Embeddings|I|Lists of numbers that place similar meanings close together.|tokens,neural-networks
vectordb|Vector databases|I|Stores that find the nearest embeddings to a query quickly.|embeddings
prompting|Prompt engineering|B|Writing inputs that give a model the context and constraints it needs.|genai
context|Context windows|B|The maximum number of tokens a model can consider at once.|tokens
rag|RAG (Retrieval Augmented Generation)|I|Retrieving relevant documents and giving them to a model with the question.|llm,vectordb
finetune|Fine-tuning|A|Further training a pretrained model on task-specific examples.|llm,training
hallucination|AI hallucinations|B|Fluent output that is false or unsupported.|genai
multimodal|Multimodal AI|I|Models that handle more than one kind of input, such as text and images.|llm
agents|AI agents|A|Systems where a model plans, calls tools, reads results and continues toward a goal.|llm,tool-calling
mcp|MCP servers|A|Servers that expose tools and data to AI apps through the Model Context Protocol.|tool-calling,apis
tool-calling|Tool calling|I|A model returns a structured request that your code executes and answers.|llm,apis`,
be: `internet|How the internet works|B|Networks that pass data in packets between addressed machines.|
client-server|Client-server architecture|B|Clients send requests; servers hold resources and respond.|internet
http|HTTP and HTTPS|B|The request and response protocol of the web; HTTPS encrypts it with TLS.|client-server
apis|APIs|B|A defined contract for one program to ask another for data or actions.|http
rest|REST APIs|I|APIs organised around resources, using standard HTTP methods and status codes.|apis
authn|Authentication|I|Verifying who a caller is.|http
authz|Authorization|I|Deciding what an identified caller may do.|authn
jwt|JWT|I|A signed token carrying claims. Signed is not the same as encrypted.|authn
middleware|Middleware|I|Functions that process a request before it reaches its handler.|express
node|Node.js|B|A runtime that executes JavaScript outside the browser.|javascript
express|Express.js|I|A minimal web framework for Node.js.|node,http
websockets|WebSockets|I|A persistent two-way connection between client and server.|http
servers|Server architecture|A|How processes, proxies, caches and databases are arranged to serve traffic.|client-server`,
db: `sql-nosql|SQL vs NoSQL|B|Fixed relational tables versus document, key-value, column or graph models.|
relational|Relational databases|B|Data kept in related tables and queried with SQL.|sql-nosql
mongodb|MongoDB|I|A database that stores JSON-like documents.|sql-nosql
postgres|PostgreSQL|I|An open-source relational database.|relational
tables|Tables and relationships|B|Rows and columns, linked one-to-one, one-to-many or many-to-many.|relational
keys|Primary and foreign keys|B|A unique row identifier, and a reference to one in another table.|tables
indexing|Indexing|I|Extra structures, often B-trees, that find rows without scanning the whole table.|tables
db-normal|Database normalization|I|Organising tables to reduce duplicated data and update errors.|keys
transactions|Transactions|I|A group of operations that succeed or fail together.|relational
acid|ACID properties|A|Atomicity, consistency, isolation and durability.|transactions
query|Query execution|A|How a database parses, plans and runs a query.|indexing`,
fe: `html|HTML|B|Markup that describes the structure of a page.|
css|CSS|B|Rules that control layout and appearance.|html
javascript|JavaScript|B|The programming language of the browser.|html
dom|DOM|B|The browser's object tree of a page, which scripts can change.|javascript
react|React|I|A library for building interfaces from components.|dom
components|Components|I|Reusable pieces of interface with their own inputs and logic.|react
state|State management|I|Where changing data lives and how updates reach the screen.|components
vdom|Virtual DOM|A|An in-memory description React compares to decide which DOM changes to make.|components
rendering|Rendering|I|Turning data and markup into pixels, on the server or client.|dom
fe-arch|Frontend architecture|A|How an application's code, data flow and builds are organised.|state`,
ops: `cloud|Cloud computing|B|Renting computing, storage and services over the internet.|internet
vm|Virtual machines|B|Emulated computers, each running its own operating system.|cloud
containers|Containers|B|Isolated processes that share the host's operating system kernel.|vm
docker|Docker|I|Tools to build images and run them as containers.|containers
kubernetes|Kubernetes|A|Schedules and heals containers across a cluster.|docker
cicd|CI/CD|I|Automatically testing and releasing code changes.|git
git|Git and GitHub|B|Version control, and a hosting service for collaborating on repositories.|
deploy|Deployment|B|Making a built application available to its users.|cloud
lb|Load balancing|I|Spreading requests across several servers.|servers
microservices|Microservices|A|An application split into small, independently deployed services.|apis,docker
model-deploy|Model deployment|I|Serving a trained model so other software can get predictions.|training,apis
mlops|MLOps pipelines|A|Automating data, training, evaluation, release and monitoring of models.|model-deploy,cicd`,
data: `collection|Data collection|B|Gathering data from sensors, logs, forms or APIs.|
cleaning|Data cleaning|B|Handling missing, duplicated and wrong values.|collection
dataviz|Data visualization|B|Showing data graphically so patterns are visible.|collection
pipelines|Data pipelines|I|Automated steps that move and transform data.|cleaning
etl|ETL|I|Extract, transform and load data into a target store.|pipelines
warehouse|Data warehouses|I|Databases organised for analysis across large histories.|etl,relational
bigdata|Big data|I|Data too large or fast for one machine to handle comfortably.|pipelines
spark|Apache Spark|A|An engine that processes data in parallel across a cluster.|bigdata
lakes|Data lakes|A|Low-cost storage of raw data in any format.|bigdata`,
};

const inModule: Record<string, number> = { 'neural-networks': 0, neurons: 2, weights: 2, activation: 2, forward: 3, backprop: 3, gradient: 4 };

export const topics: Topic[] = Object.entries(raw).flatMap(([category, block]) =>
  block.split('\n').map(line => {
    const [id, name, level, summary, needs] = line.split('|');
    return { id, name, category, level: L[level], summary, needs: needs ? needs.split(',') : [],
      lesson: id in inModule ? { module: 'neural-networks', section: inModule[id] } : undefined };
  }));

export const topicById = Object.fromEntries(topics.map(t => [t.id, t]));

export interface Path { id: string; name: string; steps: string[] }
const path = (id: string, name: string, steps: string): Path => ({ id, name, steps: steps.split(' ') });
export const paths: Path[] = [
  path('ai-fund', 'AI Fundamentals', 'what-is-ai ai-types rules intelligent-agents search knowledge'),
  path('ml-zero', 'Machine Learning from Zero', 'supervised preprocess linreg logreg training split overfit evaluation'),
  path('dl', 'Deep Learning Fundamentals', 'neurons weights activation forward gradient backprop neural-networks cnn attention transformers'),
  path('genai', 'Generative AI Engineer', 'genai tokens neural-networks embeddings transformers llm prompting vectordb rag finetune'),
  path('agents', 'AI Agent Development', 'llm apis tool-calling agents mcp'),
  path('backend', 'Backend Developer', 'internet client-server http apis rest javascript node express authn jwt indexing'),
  path('fullstack', 'Full Stack Developer', 'html css javascript dom react state http apis relational git deploy'),
  path('devops', 'Cloud and DevOps Engineer', 'git cloud vm containers docker cicd lb kubernetes'),
  path('data', 'Data Engineer', 'collection cleaning relational pipelines etl warehouse bigdata spark lakes'),
];
