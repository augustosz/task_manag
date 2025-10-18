import { UserModel } from "../models/User";
import { UserResponse } from "../types/User";
import { JWTUtils } from "../utils/jwt";
import { PasswordUtils } from "../utils/password";

async function testCrear() {
  try {
    const newUser = {
      nombre: "Augusto",
      email: "augusto2@gmail.xom",
      password: "123",
    };

    UserModel.create(newUser);
  } catch (error) {
    console.log(error);
  }
}

async function testBuscar() {
  try {
    const email = "augusto@gmail.xom";
    const usuario = await UserModel.findByEmail(email);
    console.log(usuario);
  } catch (error) {
    console.log(error);
  }
}

async function testBuscarTodos() {
  try {
    let usuarios = [];
    usuarios = await UserModel.findAll();
    console.log(usuarios);
  } catch (error) {
    console.log(error);
  }
}

async function hash() {
  const contra = await PasswordUtils.hash("12345678");
  return contra;
}

async function comprobar() {
  const passwordHasheada = await hash()
  const bool = await PasswordUtils.verify("12345678", passwordHasheada);
  if (bool) {
    console.log("permitido");
  } else {
    console.log("denegado");
  }
}

async function tokens() {
  const paylo = {
    "user": "ramiro",
    "edad": 35,
    
  }

  const token = JWTUtils.generateToken(paylo);
  console.log(token);

  const JWTpayload = JWTUtils.verifyToken(token);
  console.log(JWTpayload);
}

