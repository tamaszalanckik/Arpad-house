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

function sortKings(kings: any): any {
    const object = Object.entries(kings).sort(
        ([, a]: any, [, b]: any) => a.reignStart - b.reignStart
    );

    const sorted = [];
    for (const element of object) {
        sorted.push(element[1]);
    }

    return sorted.map((king: any) => {
        return {
            short: king.short,
            name: king.name,
        };
    });
}

app.get('/api/kings/short', async (_, res) => {
    const kings = (await prisma.kings.findMany()).map((king) => {
        return {
            short: selectHeader(king),
            name: king.name,
            reignStart: king.reign_start,
        };
    });

    const sorted = sortKings(kings);

    return res.status(200).json(JSON.stringify(sorted));
});

app.get('/api/kings/short/:string', async (req, res) => {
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
    ).map((king) => {
        return {
            short: selectHeader(king),
            name: king.name,
            reignStart: king.reign_start,
        };
    });

    const sorted = sortKings(kings);

    return res.status(200).json(JSON.stringify(sorted));
});

app.get('/api/kings/:string', async (req, res) => {
    const string = req.params.string.split('%').join('');

    const king = await prisma.kings.findMany({
        where: {
            name: {
                contains: string,
                mode: 'insensitive',
            },
        },
    });

    return res.status(200).json(JSON.stringify(king));
});

app.put('/api/kings/update/:string', async (req, res) => {
    const temp = req.params.string.split('|');
    const kingName = temp[0]?.split('%').join('');
    const reignStart = parseInt(temp[1]!);
    const king = req.body.king;

    if (!kingName || !reignStart) return;
    if (!king) return;

    await prisma.kings.updateMany({
        where: {
            AND: [
                {
                    name: {
                        contains: kingName,
                        mode: 'insensitive',
                    },
                },
                {
                    reign_start: reignStart,
                },
            ],
        },
        data: {
            name: king.name,
            reign_start: parseInt(king.reign_start),
            reign_end: parseInt(king.reign_end),
            coronation_place: king.coronation_place,
            info: king.info,
        },
    });

    return res.sendStatus(200);
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
