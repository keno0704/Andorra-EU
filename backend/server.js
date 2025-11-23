const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const prescripcionRoutes = require('./routes/prescripcionRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

app.use('/api', prescripcionRoutes);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
