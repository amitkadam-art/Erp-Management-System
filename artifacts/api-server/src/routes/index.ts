import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import studentsRouter from "./students";
import facultyRouter from "./faculty";
import departmentsRouter from "./departments";
import coursesRouter from "./courses";
import attendanceRouter from "./attendance";
import feesRouter from "./fees";
import notificationsRouter from "./notifications";
import leaveRouter from "./leave";
import resultsRouter from "./results";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(studentsRouter);
router.use(facultyRouter);
router.use(departmentsRouter);
router.use(coursesRouter);
router.use(attendanceRouter);
router.use(feesRouter);
router.use(notificationsRouter);
router.use(leaveRouter);
router.use(resultsRouter);
router.use(dashboardRouter);

export default router;
