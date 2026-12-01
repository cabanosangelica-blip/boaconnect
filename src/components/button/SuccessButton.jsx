import Button from "./Button";

export default function SuccessButton({

    type = "button",

    children = "Submit",

    icon,

    ...props

}) {

    return (

        <Button

            {...props}

            type={type}

            variant="success"

            icon={icon}

        >

            {children}

        </Button>

    );

}