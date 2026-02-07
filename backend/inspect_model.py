
import torch
import sys

def inspect_model(path):
    print(f"Inspecting {path}...")
    try:
        # Try loading as state dict first
        state_dict = torch.load(path, map_location='cpu')
        
        if isinstance(state_dict, dict):
            print("Successfully loaded as dict.")
            print("Keys:", list(state_dict.keys())[:20]) # Print first 20 keys
            
            # Heuristics
            if 'conv1.weight' in state_dict:
                print("Guess: Convolutional Neural Network (possibly ResNet-like)")
            elif 'features.0.weight' in state_dict:
                 print("Guess: VGG or generic CNN")
        else:
            print(f"Loaded object is of type: {type(state_dict)}")
            print(state_dict)

    except Exception as e:
        print(f"Error loading model: {e}")

if __name__ == "__main__":
    inspect_model("core/models/face_emotion_model.pth")
