import { Request, Response } from 'express'
import User from '../models/User.js';
import bcrypt from 'bcrypt';

//controlllers for user registration
export const registerUser = async (req: Request, res: Response) => {
    try {
        const { email, name, password } = req.body;

        //find user by email
        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "User already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPass = await bcrypt.hash(password, salt);

        const newUser = new User({ name, email, password: hashedPass });
        await newUser.save();

        //setting userData in the sessions
        req.session.isLoggedIn = true;
        req.session.userId = newUser._id;
        return res.json({
            message: "Account created successfuly", user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        })
    } catch (error: any) {
        console.log(error)
        res.status(500).json({ message: error.message });
    }
}

//controller function to login user
export const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        //find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid Email or Password" });
        }

        const isPassCorrect = await bcrypt.compare(password, user.password);

        if (!isPassCorrect) {
            return res.status(400).json({ message: "Invalid Email or Password" });
        }

        //setting userData in the sessions
        req.session.isLoggedIn = true;
        req.session.userId = user._id;
        return res.json({
            message: "Login successfuly", user: {
                _id: user._id,
                name: user.name,
                email: user.email
            }
        })
    } catch (error: any) {
        console.log(error)
        res.status(500).json({ message: error.message });
    }
}

//Controllers for user log out
export const logoutUser = async (req: Request, res: Response) => {
    req.session.destroy((error: any) => {
        if (error) {
            console.log(error)
            return res.status(500).json({ message: error.message })
        }
    })

    return res.json({ message: "Logged Out Successfuly" });
}

//Controller to verify loggeg in or not
export const verifyUser = async (req: Request, res: Response) => {
    try {
        const { userId } = req.session;
        const user = await User.findById(userId).select('-password');

        if (!user) {
            return res.status(400).json({ message: "Invalid User" });
        }

        return res.json({ user });

    } catch (error: any) {
        console.log(error)
        res.status(500).json({ message: error.message });
    }
}