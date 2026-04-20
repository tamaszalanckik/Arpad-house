import express from 'express';
import cors from 'cors';

const app = express();
const port = 80;

app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
    return res.send('Hello World!');
});

app.listen(port, () => {
    console.log('Server listens ' + port);
});
