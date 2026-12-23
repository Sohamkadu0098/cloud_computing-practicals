import tkinter as tk


def change_color():
    color = entry.get().strip()
    if color:
        try:
            root.configure(bg=color)
        except tk.TclError:
            pass


root = tk.Tk()
root.title("tk")
root.geometry("320x180")

label = tk.Label(root, text="Enter color:")
label.place(x=20, y=30)

entry = tk.Entry(root, width=20)
entry.place(x=110, y=30)

btn = tk.Button(root, text="Submit", command=change_color)
btn.place(x=130, y=75)

root.mainloop()
