import { TaskProvider } from "./store/TaskContext";
import Trackwise from "./designs/trackwise/Trackwise";

export default function App() {
  return (
    <TaskProvider>
      <Trackwise />
    </TaskProvider>
  );
}
