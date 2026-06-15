import axios from "axios";

export const api = axios.create({

    baseURL: "http://localhost:8000/gateway"
});

api.interceptors.request.use(

    (config) => {

        const token =
            localStorage.getItem("token");

        if(token) {

            config.headers.Token = token;
        }

        return config;
    }
);

export const apibaseurl =
    "http://localhost:8000/gateway";

export const imgurl = "";

export function callApi(
    method,
    url,
    data,
    headers,
    callback
) {

    axios({

        method,
        url,
        data,
        headers: {

            ...headers,

            Token:
                localStorage.getItem("token")
        }

    })
    .then((response) => {

        callback(response.data);

    })
    .catch((error) => {

        console.log(error);

        callback({
            code: 500,
            message: "Server Error"
        });
    });
}