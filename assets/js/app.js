let cl = console.log;

const postForm = document.getElementById('postForm')
const titleControl = document.getElementById('title')
const contentControl = document.getElementById('content')
const userIdControl = document.getElementById('userId')
const addPost = document.getElementById('addPost')
const updatePost = document.getElementById('updatePost')
const postContainer = document.getElementById('postContainer')
const loader = document.getElementById('loader')

let BASE_URL = `https://crud-35fc1-default-rtdb.asia-southeast1.firebasedatabase.app`
let POST_URL = `${BASE_URL}/posts.json`

const snackBar = (msg, icon)=>{
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 2000
    })
}

let objtoarr = (obj)=>{
    let formArr = []
    for(const key in obj){
        obj[key].id = key
    
        formArr.unshift(obj[key])
    }
    return formArr
    cl(formArr)
}
objtoarr()

let postTemplating = (arr) =>{
    let result = ``
    arr.forEach(f=>{
        result += `<div class="col-md-4 my-4">
                <div class="card" id="${f.id}">
                    <div class="card-header">
                        <h4 title="${f.title}">${f.title}</h4>
                    </div>
                    <div class="card-body">
                        <p>${f.content}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick = "onEdit(this)" class="btn btn-primary">Edit</button>
                        <button onclick = "onRemove(this)" class="btn btn-danger">Remove</button>
                    </div>
                </div>
            </div>`
    })
    postContainer.innerHTML = result;
}

const onEdit = (ele) =>{
    let Edit_Id = ele.closest('.card').id;
    localStorage.setItem('Edit_Id', Edit_Id)
    let Edit_Url = `${BASE_URL}/posts/${Edit_Id}.json`

    makeApiCall('GET', Edit_Url, null)
        // snackBar('Post is fetch successfully!!!', 'success')
        .then(res=>{
            titleControl.value = res.title;
            contentControl.value = res.content;
            userIdControl.value = res.userId;

            addPost.classList.add('d-none')
            updatePost.classList.remove('d-none')
        })
}

const onRemove = (ele) =>{

    Swal.fire({
  title: "Are you sure want to remove this post!!!!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonText: "Remove"
}).then((result) => {
  if (result.isConfirmed) {
    let Remove_Id = ele.closest('.card').id;
    let Remove_Url = `${BASE_URL}/posts/${Remove_Id}.json`

    makeApiCall('DELETE', Remove_Url, null)
        .then(res=>{
            let card = document.getElementById(Remove_Id).parentElement
            card.remove()
    snackBar(`${Remove_Id} is removed successfully!!!`, 'success')

        })
  }
});
}

const makeApiCall = (methodName, fetch_URL, msgBody)=>{
    let msg = msgBody ? JSON.stringify(msgBody) : null;
    loader.classList.remove('d-none')
    return fetch(fetch_URL, {
        method: methodName,
        body : msg,
        headers:{
            "Auth" : "JWT token get form LS",
            "content-type" : "application/json"
        }
    })
    .then(res=>{
        return res.json()
    })
    .catch(cl)
    .finally(res=>{
        loader.classList.add('d-none')
    })
}

makeApiCall('GET', POST_URL, null)
    .then(res=>{
        let posts = objtoarr(res)
        cl(posts)
        postTemplating(posts)
    })

const onSubmitPosts =(eve)=>{
    eve.preventDefault()
    let obj = {
        title : titleControl.value,
        content : contentControl.value,
        userId : userIdControl.value
    }
    cl(obj)
    makeApiCall('POST', POST_URL, obj)
        .then(res=>{
            postForm.reset()
            let newId = res.name;
            obj.id = newId
            let card = document.createElement('div')
            card.className = `col-md-4 my-4`
            card.innerHTML = `<div class="card" id="${obj.id}">
                    <div class="card-header">
                        <h4 title="${obj.title}">${obj.title}</h4>
                    </div>
                    <div class="card-body">
                        <p>${obj.content}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick = "onEdit(this)" class="btn btn-primary">Edit</button>
                        <button onclick = "onRemove(this)" class="btn btn-danger">Remove</button>
                    </div>
                </div>`
            postContainer.prepend(card)
        snackBar(`The ${obj.title} added successfully!!!`, 'success')
        })
}

const onUpdatePost = (eve) =>{
    let Update_Id = localStorage.getItem('Edit_Id')
    let Update_Url = `${BASE_URL}/posts/${Update_Id}.json`

    let Update_Obj = {
        title : titleControl.value,
        content : contentControl.value,
        userId : userIdControl.value,
        id : Update_Id
    }

    makeApiCall('PATCH', Update_Url, Update_Obj)
        .then(res=>{
            postForm.reset()
            let card = document.getElementById(Update_Id)
            let h4 = card.querySelector('h4')
            cl(h4)
            let p = card.querySelector('p')
            h4.innerHTML = res.title;
            p.innerHTML = res.content;
            h4.title = res.title

            addPost.classList.remove('d-none')
            updatePost.classList.add('d-none')
        snackBar(`The ${res.title} updated successfully!!!`, 'success')
        })
}

postForm.addEventListener('submit', onSubmitPosts)
updatePost.addEventListener('click', onUpdatePost)