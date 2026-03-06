import express from "express";
import cors from "cors";
import { writeFileSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { engine } from "express-handlebars";

const app = express();
const PORT = 3033;

app.use(express.json());
app.use(cors());

app.engine(
    "hbs",
    engine({
        extname: ".hbs",
        defaultLayout: false,
    }),
);

app.set("view engine", "hbs");
app.set("views", "./views");
app.use(express.static("public"));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, "data", "users.json");

function getNextId(arr) {
    return arr.length === 0 ? 1 : arr.at(-1).id + 1;
}

const fsWrite = (data) => {
    writeFileSync(filePath, JSON.stringify(data, null, 4));
};
const fsRead = () => {
    const data = readFileSync(filePath, "utf-8");
    return JSON.parse(data || "[]");
};

app.get("/", (req, res) => {
    const users = fsRead()
    res.render("home", {
        users,
    });
});
//     res.status(200).json({
//         message: "Server is running",
//     });
// });

app.post("/user", (req, res) => {
    const { name, phone, pass, userName } = req.body;

    if (!name || !phone || !pass || !userName) {
        return res.status(400).json({ message: "all fields must full" });
    }

    const data = fsRead();

    const user = {
        id: getNextId(data),
        name,
        phone,
        pass,
        userName,
    };

    data.push(user);
    fsWrite(data);

    return res.status(201).json({
        success: true,
        data: user,
    });
});

app.listen(PORT, () => {
    console.log(`listining on ${PORT}`);
});

app.get("/users", (req, res) => {
    const data = fsRead();
    res.status(200).send({
        success: true,
        data: data,
    });
});

app.get("/user/:id", (req, res) => {
    const userID = req.params.id;
    const data = fsRead();
    const user = data.find((el) => el.id == userID);
    if (!user) {
        res.status(404).send({
            success: false,
            message: "user is not found",
        });
        return;
    }
    res.status(200).send({
        success: true,
        data: user,
    });
});

app.delete("/user/:id", (req, res) => {
    const userId = req.params.id;
    const data = fsRead();
    if (data.find((el) => el.id != userId)) {
        res.status(404).send({
            success: false,
            message: "user is not found",
        });
        return;
    }
    const filterData = data.filter((el) => el.id != userId);
    fsWrite(filterData);
    res.status(202).send({
        success: true,
        message: `user ID: ${userId} is deleted`,
    });
});

app.put("/user/:id", (req, res) => {
    const userId = Number(req.params.id);
    const data = fsRead();

    const { name, phone, pass, userName } = req.body;
    if (!name || !phone || !pass || !userName) {
        res.status(404).send({
            success: false,
            message: "field not enough",
        });
        return;
    }

    let index = data.findIndex((el) => el.id === userId);

    if (index === -1) {
        res.status(404).send({
            success: false,
            message: "user no found",
        });
    }

    data[index] = {
        ...data[index],
        name,
        phone,
        pass,
        userName,
        id: userId,
    };
    fsWrite(data);

    res.status(200).send({
        success: true,
        data: data[index],
    });
});

app.patch("/user/:id", (req, res) => {
    const userId = Number(req.params.id);
    const { name, phone, pass, userName } = req.body;
    const data = fsRead();

    const index = data.findIndex((el) => el.id === userId);

    if (index === -1) {
        res.status(404).send({
            success: false,
            message: "user no found",
        });
    }

    data[index] = {
        ...data[index],
        ...req.body
    }

    fsWrite(data);

    res.status(200).send({
        success: true,
        data: data[index]
    })

});
