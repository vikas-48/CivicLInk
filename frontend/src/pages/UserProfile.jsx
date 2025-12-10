import React, { useEffect, useState, useContext } from "react";
import API from "../api/api";
import { AuthContext } from "../context/AuthContext";

export default function UserProfile(){
  const { user } = useContext(AuthContext);
  const [myIssues, setMyIssues] = useState([]);

  useEffect(()=> {
    // no endpoint for user's issues created in prototype; query via /api/issues?reporter=...
    API.get("/issues?reporter_id="+user.id).then(r=>setMyIssues(r.data.issues)).catch(()=>{});
  }, [user]);

  return (
    <div>
      <h2>Profile</h2>
      <div>User ID: {user?.id}</div>
      <h3>My Reports (prototype)</h3>
      {myIssues.map(i=> <div key={i._id}>{i.subcategory} - {i.status}</div>)}
    </div>
  );
}
