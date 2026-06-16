import sendMail from "../config/nodemailer.js"


const sendMailToRegister = (userMail, token, role) => {
    const typeParam = role ? `?type=${role}` : ''

    return sendMail(
        userMail,
        "Bienvenido a InterviAI 🤖  💼",
        `
            <h1>Confirma tu cuenta</h1>
            <p>Hola, haz clic en el siguiente enlace para confirmar tu cuenta:</p>
            <a href="${process.env.URL_FRONTEND}confirmar/${token}${typeParam}">
            Confirmar cuenta
            </a>
            <hr>
            <footer>El equipo de InterviAI te da la más cordial bienvenida.</footer>
        `
    )
}

const sendMailToRecoveryPassword = (userMail, token) => {

    return sendMail(
        userMail,
        "Recupera tu contraseña",
        `
            <h1> InterviAI- 🤖  💼</h1>
            <p>Has solicitado restablecer tu contraseña.</p>
            <a href="${process.env.URL_FRONTEND}recuperarpassword/${token}">
            Clic para restablecer tu contraseña
            </a>
            <hr>
            <footer>El equipo de InterviAI te da la más cordial bienvenida.</footer>
        `
        )
}



export {
    sendMailToRegister,
    sendMailToRecoveryPassword
}