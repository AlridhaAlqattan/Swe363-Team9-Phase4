import "dotenv/config";
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

const app = express();
const port = process.env.PORT || 5000;
const url = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

await mongoose.connect(url);
console.log("Connected to MongoDB");


const reportSchema = new mongoose.Schema({
    _id: String,
    title: String,
    description: String,
category: String,
priority: String,
status: String,
reporterId: String,
buildingId: String,
location: String,
technicianId: String,
photo: String,
photoName: String,
original: String,
activity: String,
rating: Number,
submittedAt: Date,
createdAt: Date,
updatedAt: Date
})

const Report = mongoose.model("reports", reportSchema);




app.get("/Technician/PendingReports", async (req, res) => {
    try{
    const reports = await Report.find({status:{$in : ["Assigned", "New", "In progress"]}});
    res.json(reports);}

    catch (e){res.status(500).json({"message": e.message})}
})



app.put("/Technician/:techId/Report/:id/:choice", async (req,res) =>{
    try{
        const reportId = req.params.id;
        const choice = req.params.choice;
        const report = await Report.findById(reportId)

        if (!report) {return res.status(404).json({"Message": "Report not found"})}

        else {
            report.status = (choice === "Accept") ? "In progress" : "New";
            report.technicianId = (choice === "Accept") ? req.params.techId : null;
            await report.save()
            res.status(200).json("Successfully saved choice");
        }
    }
    catch (e) {res.status(500).json({"message": e.message})}
})

app.get("/Technician/AssignedReports/:techId", async (req,res) => {
    try{
        const techId = req.params.techId;
        const reports = await Report.find({technicianId: techId})
        res.json(reports);
    }
    catch (e) {res.status(500).json({"message": e.message})}
})


app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
});