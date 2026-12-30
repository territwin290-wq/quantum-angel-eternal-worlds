#include <switch.h>
#include <stdio.h>
#include <stdbool.h>

int main(int argc, char* argv[])
{
    consoleInit(NULL);

    int playerX = 0;
    int playerZ = 0;
    unsigned int conversations = 0;
    const char* message = "Welcome to Hearthmere. The road is open.";

    while (appletMainLoop())
    {
        hidScanInput();
        const u64 keysDown = hidKeysDown(CONTROLLER_P1_AUTO);

        if (keysDown & KEY_PLUS)
            break;

        if (keysDown & KEY_DLEFT)  playerX--;
        if (keysDown & KEY_DRIGHT) playerX++;
        if (keysDown & KEY_DUP)    playerZ--;
        if (keysDown & KEY_DDOWN)  playerZ++;

        if (keysDown & KEY_A)
        {
            conversations++;
            message = "You greet a Hearthmere villager. More NPCs are coming!";
        }

        if (keysDown & KEY_B)
            message = "You pause beside the village path and take in the view.";

        consoleClear();
        printf("\x1b[1;1H");
        printf("==============================================\n");
        printf("       QUANTUM ANGEL INFINITE WORLDS          \n");
        printf("            HEARTHMERE SWITCH TEST            \n");
        printf("==============================================\n\n");
        printf("Native homebrew bring-up build 0.1.0\n");
        printf("This is the separate Switch test target.\n\n");

        printf(" EXPLORATION TEST\n");
        printf(" Player position: X %d   Z %d\n", playerX, playerZ);
        printf(" Villager greetings: %u\n\n", conversations);

        printf(" CONTROLS\n");
        printf(" D-Pad  Move around the test area\n");
        printf(" A      Greet a villager\n");
        printf(" B      Pause and look around\n");
        printf(" +      Exit test\n\n");

        printf(" HEARTHMERE\n");
        printf("       [Forest]       [Hills]\n");
        printf("           \\           /\n");
        printf("            \\  ROAD   /\n");
        printf("         [Village Square]\n");
        printf("             |  You  |\n\n");

        printf(" %s\n", message);
        printf("\nNext milestone: native 3D scene and camera.\n");
        printf("==============================================\n");

        consoleUpdate(NULL);
        svcSleepThread(16 * 1000 * 1000);
    }

    consoleExit(NULL);
    return 0;
}
