import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, errorMessage } from '../api';
import Step3Report from '../components/Step3Report';
function InterviewReport() {
  const {id} = useParams()
  const [report,setReport] = useState(null);
  const [error,setError] = useState("");
   
  useEffect(()=>{
    const fetchReport = async () => {
      try {
        const result = await api.get("/interview/report/" + id)

        setReport(result.data)
      } catch (error) {
        setError(errorMessage(error, "Could not load the report"))
      }
    }

    fetchReport()
  },[id])


    if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">
          {error || "Loading Report..."}
        </p>
      </div>
    );
  }

  return <Step3Report report={report}/>
}

export default InterviewReport
