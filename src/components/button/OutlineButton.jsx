import Button from "./Button";

export default function OutlineButton({

    type = "button",

    children = "Submit",

    icon,

    ...props

}) {

    return (

        <Button

            {...props}

            type={type}

            variant="outline"

            icon={icon}

        >

            {children}

        </Button>

    );

}