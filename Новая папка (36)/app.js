//fetch() функция которая отправляет запрос на bachend и получаь с нее данные
//axios() функция которая используется в крупных проектах
//XMLHttpRequest() старая версия
//AJAX-Async JS and XML общая функция в составе которой эти 3 функции
//HTTP METHODS(GET-получение данных, POST-отправление данных, PUT/PATCH-изменение данных, DELET-удаление)


//async-делает функцию синхронной возвращая promise await-останавливает выполнение кода функции пока promise не выполниться
//todos удаляем потомучто это просто название
//baseUrl хранит адрес
//req-ответ API
//JSON-переделывает инфо под удобную JS



const root=document.querySelector("#root")

const _baseUrl="https://jsonplaceholder.typicode.com"

// function getData(){
//     fetch(_baseUrl+"/users")
//     .then(req=>req.json())
//     .then(data=>{
//         console.log(data);
//         showData(data)
//     })
// }


async function getData() {
    const respons=await fetch(_baseUrl+"/todos")
    const data=await respons.json()
    console.log(data);
    showData(data)
}

getData()

function showData(arr){
    for (const user of arr) {
        root.innerHTML+=`
        <h3>${user.title}</h3>
        `
    }
}