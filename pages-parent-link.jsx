function ParentLinkChild(){

const [childId,setChildId]=React.useState("");

const link=async()=>{

try{

await window.NiroggiApi.linkGuardianChild(childId);

alert(
"Child linked successfully"
);

}
catch(e){

alert(e.message);

}

};


return (

<div>

<h2>
Link Child
</h2>


<input
placeholder="Child ID"
value={childId}
onChange={
e=>setChildId(e.target.value)
}
/>


<button onClick={link}>
Link
</button>


</div>

)

}