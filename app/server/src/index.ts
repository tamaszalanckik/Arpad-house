import express from 'express';
import cors from 'cors';
import { prisma } from '../lib/prisma';

const app = express();
const port = 80;

app.use(express.json());
app.use(cors());

app.get('/api', (_, res) => {
    return res.send('Server OK!');
});

function selectHeader(king: any): string {
    return `${king.name} ${king.reign_start}-${king.reign_end}`;
}

app.get('/api/kings', async (_, res) => {
    const kings = (await prisma.kings.findMany()).map((king) =>
        selectHeader(king)
    );

    return res.status(200).json(JSON.stringify(kings));
});

app.get('/api/kings/:string', async (req, res) => {
    const string = req.params.string;

    const kings = (
        await prisma.kings.findMany({
            where: {
                name: {
                    contains: string,
                    mode: 'insensitive',
                },
            },
        })
    ).map((king) => selectHeader(king));

    return res.status(200).json(JSON.stringify(kings));
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
